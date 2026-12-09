import {expect,test,type BrowserContext,type Page} from '@playwright/test';

// Runs against a build made with a fake Supabase address, for example:
// EXPO_PUBLIC_SUPABASE_URL=https://fake.supabase.test EXPO_PUBLIC_SUPABASE_KEY=test npm run build:web
// AMI_FAKE_SUPABASE=https://fake.supabase.test npx playwright test tests/account.spec.ts
const FAKE=process.env.AMI_FAKE_SUPABASE;
test.skip(!FAKE,'Set AMI_FAKE_SUPABASE to the fake Supabase URL the build was made with.');

type Row={user_id:string;data:unknown};
// A tiny stand-in for Supabase Auth and the progress table, shared by every "device" in a test.
function fakeSupabase(){
  const rows=new Map<string,Row>(),users=new Map<string,string>();
  let deleted=0;
  const attach=async(context:BrowserContext)=>{
    await context.route(`${FAKE}/**`,async route=>{
      const req=route.request(),url=new URL(req.url()),path=url.pathname,auth=req.headers()['authorization']??'';
      const json=(status:number,body?:unknown)=>route.fulfill({status,contentType:'application/json',body:body===undefined?'':JSON.stringify(body)});
      if(path==='/auth/v1/otp')return json(200,{});
      if(path==='/auth/v1/verify'){
        const {email,token}=req.postDataJSON();
        if(token!=='123456')return json(403,{code:'otp_expired',error_code:'otp_expired',msg:'Token has expired or is invalid'});
        if(!users.has(email))users.set(email,`user-${users.size+1}`);
        const id=users.get(email)!;
        return json(200,{access_token:`token-${id}`,token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:`refresh-${id}`,
          user:{id,email,aud:'authenticated',role:'authenticated',created_at:'2026-12-09T00:00:00Z',app_metadata:{},user_metadata:{}}});
      }
      if(path==='/auth/v1/logout')return route.fulfill({status:204});
      const user=auth.replace('Bearer token-','');
      if(path==='/rest/v1/progress'&&req.method()==='GET'){
        const row=rows.get(user);
        if((req.headers()['accept']??'').includes('vnd.pgrst.object'))return row?json(200,{data:row.data}):json(406,{code:'PGRST116',message:'JSON object requested, multiple (or no) rows returned',details:'The result contains 0 rows'});
        return json(200,row?[{data:row.data}]:[]);
      }
      if(path==='/rest/v1/progress'&&req.method()==='POST'){
        const body=req.postDataJSON(),row=Array.isArray(body)?body[0]:body;
        if(row.user_id!==user)return json(403,{message:'row-level security'});
        rows.set(user,{user_id:user,data:row.data});return route.fulfill({status:201});
      }
      if(path==='/rest/v1/rpc/delete_my_account'){rows.delete(user);deleted++;return route.fulfill({status:204});}
      return json(404,{message:`not faked: ${req.method()} ${path}`});
    });
  };
  return {rows,attach,deleted:()=>deleted};
}
async function signIn(page:Page,email:string){
  await page.goto('/account');
  await page.getByRole('textbox',{name:'Email address'}).fill(email);
  await page.getByRole('button',{name:'Email me a code'}).click();
  await page.getByRole('textbox',{name:'Code from the email'}).fill('123456');
  await page.getByRole('button',{name:'Sign in',exact:true}).click();
  await expect(page.getByText(email,{exact:true})).toBeVisible();
  await expect(page.getByText(/Saved to your account/)).toBeVisible();
}
test('guest progress moves into a new account and appears on a second device',async({browser})=>{
  const fake=fakeSupabase();
  const laptop=await browser.newContext(),phone=await browser.newContext({viewport:{width:390,height:844}});
  await fake.attach(laptop);await fake.attach(phone);
  const a=await laptop.newPage(),b=await phone.newPage();

  // As a guest on the laptop: bookmark a word and complete a reading.
  await a.goto('/learn?section=vocabulary&id=word-3');
  await a.getByRole('button',{name:'Bookmark',exact:true}).click();
  await a.goto('/learn?section=reading&id=reading-1');
  await a.getByRole('button',{name:'Mark reading complete'}).click();
  await expect(a.getByRole('button',{name:'Reading completed'})).toBeVisible();

  await signIn(a,'learner@example.com');
  expect(JSON.stringify(fake.rows.get('user-1')?.data)).toContain('reading-1');

  // The phone signs in with the same email and sees the laptop's progress.
  await signIn(b,'learner@example.com');
  await b.goto('/learn?section=reading&id=reading-1');
  await expect(b.getByRole('button',{name:'Reading completed'})).toBeVisible();
  await b.goto('/learn?section=saved');
  await expect(b.getByText('Use the bookmark icon')).toBeHidden();
  await b.goto('/progress');
  await expect(b.getByText('1 day streak').or(b.getByText('day streak'))).toBeVisible();

  // Progress made on the phone reaches the laptop when it comes back to the tab.
  await b.goto('/learn?section=conversations&id=conversation-2');
  await b.getByRole('button',{name:'Mark conversation complete'}).click();
  await expect.poll(()=>JSON.stringify(fake.rows.get('user-1')?.data)).toContain('conversation-2');
  await a.goto('/learn?section=conversations&id=conversation-2');
  await expect(a.getByRole('button',{name:'Conversation completed'})).toBeVisible();

  // Signing out clears this device; signing in again restores everything.
  await a.goto('/account');
  await a.getByRole('button',{name:'Sign out'}).click();
  await expect(a.getByRole('button',{name:'Email me a code'})).toBeVisible();
  await a.goto('/learn?section=reading&id=reading-1');
  await expect(a.getByRole('button',{name:'Mark reading complete'})).toBeVisible();
  await signIn(a,'learner@example.com');
  await a.goto('/learn?section=reading&id=reading-1');
  await expect(a.getByRole('button',{name:'Reading completed'})).toBeVisible();

  // A different person signing in on the same laptop does not get the first learner's progress.
  await a.goto('/account');await a.getByRole('button',{name:'Sign out'}).click();
  await expect(a.getByRole('button',{name:'Email me a code'})).toBeVisible();
  await signIn(a,'someone.else@example.com');
  await a.goto('/learn?section=reading&id=reading-1');
  await expect(a.getByRole('button',{name:'Mark reading complete'})).toBeVisible();
  expect(JSON.stringify(fake.rows.get('user-2')?.data)).not.toContain('reading-1');

  // Deleting the account removes its data.
  await a.goto('/account');
  await a.getByRole('button',{name:'Delete my account'}).click();
  await a.getByRole('button',{name:'Yes, delete my account'}).click();
  await expect(a.getByRole('button',{name:'Email me a code'})).toBeVisible();
  expect(fake.deleted()).toBe(1);
  expect(fake.rows.has('user-2')).toBe(false);
  await laptop.close();await phone.close();
});

test('a wrong code shows a helpful message',async({browser})=>{
  const fake=fakeSupabase(),context=await browser.newContext();await fake.attach(context);
  const page=await context.newPage();
  await page.goto('/account');
  await page.getByRole('textbox',{name:'Email address'}).fill('not-an-email');
  await page.getByRole('button',{name:'Email me a code'}).click();
  await expect(page.getByText('Please enter a valid email address.')).toBeVisible();
  await page.getByRole('textbox',{name:'Email address'}).fill('learner@example.com');
  await page.getByRole('button',{name:'Email me a code'}).click();
  await expect(page.getByRole('button',{name:/Send a new code \(\d+s\)/})).toBeDisabled();
  await page.getByRole('textbox',{name:'Code from the email'}).fill('000000');
  await page.getByRole('button',{name:'Sign in',exact:true}).click();
  await expect(page.getByText(/That code did not work/)).toBeVisible();
  await context.close();
});
