import {expect,test} from '@playwright/test';
import {readFile} from 'node:fs/promises';

test('complete a challenge day, retry an answer and keep progress after reload',async({page})=>{
  await page.goto('/');
  await expect(page.getByText('Your learning dashboard')).toBeVisible();
  await page.getByRole('link',{name:'Continue learning'}).click();
  await expect(page.getByText('Day 1 · I am, you are, she is')).toBeVisible();
  for(const tab of ['Sentences','Grammar','Reading','Speaking','Quiz']){
    await page.getByRole('button',{name:`Next · ${tab}`}).click();
  }
  await expect(page.getByRole('button',{name:'Mark day complete'})).toBeDisabled();
  await page.getByRole('button',{name:'are',exact:true}).click();
  await expect(page.getByText('Try again.',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Retry'}).click();
  await page.getByRole('button',{name:'am',exact:true}).click();
  await expect(page.getByText('Well done!')).toBeVisible();
  await page.getByRole('button',{name:'Mark day complete'}).click();
  await expect(page.getByText('DAY COMPLETED',{exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByText('DAY COMPLETED',{exact:true})).toBeVisible();
  await page.goto('/');
  await expect(page.getByText('1 of 30 days complete')).toBeVisible();
  await expect(page.getByText('1 day streak')).toBeVisible();
});

test('search, bookmark, translate and save writing',async({page})=>{
  await page.goto('/');
  const search=page.getByRole('textbox',{name:'Search lessons, words, and phrases'});
  await search.fill('appointment');
  await search.press('Enter');
  await page.getByRole('link',{name:/^appointment a meeting planned/}).click();
  await page.getByRole('button',{name:'Bookmark',exact:true}).click();
  await page.getByRole('link',{name:'Open settings'}).click();
  await page.getByRole('button',{name:/Hindi/}).click();
  await page.getByRole('button',{name:'Dark',exact:true}).click();
  await page.getByRole('link',{name:'Saved items',exact:true}).click();
  await expect(page.getByText(/मुलाकात का तय समय/)).toBeVisible();
  await page.goto('/learn?section=writing');
  await page.getByRole('button',{name:'Diary',exact:true}).click();
  await page.getByRole('textbox',{name:'Your writing'}).fill('I called the library today.');
  await page.getByRole('button',{name:'Save writing'}).click();
  await expect(page.getByText('Saved on this device.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('I called the library today.')).toBeVisible();
});

test('download actual story and worksheet PDFs on desktop and mobile',async({page})=>{
  for(const [width,height] of [[1440,900],[390,844]]){
    await page.setViewportSize({width,height});
    for(const [path,name] of [['/learn?section=reading&id=reading-1','reading-1'],['/learn?section=printables','worksheet-vocabulary']]){
      await page.goto(path);
      const downloadWait=page.waitForEvent('download');
      await page.getByRole('button',{name:'Download PDF',exact:true}).first().click();
      const download=await downloadWait;
      expect(download.suggestedFilename()).toBe(`little-english-wins-${name}.pdf`);
      const bytes=await readFile((await download.path())!);
      expect(bytes.subarray(0,5).toString()).toBe('%PDF-');
      expect(bytes.length).toBeGreaterThan(1000);
    }
  }
});

test('welcome and all learning areas fit narrow screens',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto('/');
  await expect(page.getByText('Your learning dashboard')).toBeVisible();
  await expect(page.getByRole('link',{name:'Continue learning'})).toBeVisible();
  const screens=[
    ['Daily English','Daily English'],['Basic Grammar','Basic Grammar'],['Vocabulary','Vocabulary'],
    ['Conversations','Real-Life Conversations'],['Read & Learn','Read & Learn'],['Speak & Practice','Speak & Practice'],
    ['Common Mistakes','Common English Mistakes'],['Writing Practice','Writing Practice'],['Games & Quizzes','Games & Quizzes'],
    ['30-Day Challenge','30-Day Challenge'],['Printables','Printables'],
  ];
  for(const [name,heading] of screens){
    await page.getByRole('button',{name:'Open navigation'}).click();
    await page.getByRole('link',{name,exact:true}).click();
    await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
});

test('games give explanations, accept retries and run without startup errors',async({page})=>{
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/learn?section=games');
  await expect(page.getByRole('heading',{name:'Games & Quizzes'})).toBeVisible();
  await page.getByRole('textbox',{name:'Type your answer'}).fill('market');
  await page.getByRole('button',{name:'Check answer'}).click();
  await expect(page.getByText(/appointment means a meeting planned/)).toBeVisible();
  await page.getByRole('button',{name:'Retry'}).click();
  await page.getByRole('textbox',{name:'Type your answer'}).fill('appointment');
  await page.getByRole('button',{name:'Check answer'}).click();
  await expect(page.getByText('Well done!')).toBeVisible();

  await page.getByRole('button',{name:'Arrange sentences'}).click();
  for(const token of ['I','have','an','appointment','at','ten.']){
    await page.getByRole('button',{name:token,exact:true}).click();
  }
  await page.getByRole('button',{name:'Check order'}).click();
  await expect(page.getByText('Well done!')).toBeVisible();

  await page.getByRole('button',{name:'Vocabulary flashcards'}).click();
  await page.getByRole('button',{name:'Reveal meaning'}).click();
  await expect(page.getByText('a meeting planned for a certain time')).toBeVisible();
  expect(errors).toEqual([]);
});

test('loud reading lists 5- and 10-minute passages with a takeaway and credit',async({page})=>{
  await page.goto('/learn?section=loud');
  await expect(page.getByText('How to read aloud')).toBeVisible();
  await expect(page.getByRole('link',{name:/^Thirteen small habits/})).toBeVisible();
  await page.getByRole('button',{name:/^10-minute readings/}).click();
  await page.getByRole('link',{name:/^The three questions/}).click();
  await expect(page).toHaveURL(/section=loud&id=ten-tolstoy-questions/);
  await expect(page.getByText('Take from it:')).toBeVisible();
  await expect(page.getByText(/Adapted in simple English from The Three Questions by Leo Tolstoy/)).toBeVisible();
  await page.goto('/learn?section=loud&id=five-summary-atomic-habits');
  await expect(page.getByText(/not affiliated with or endorsed by the author or publisher/)).toBeVisible();
  await page.getByRole('button',{name:'I read it aloud'}).click();
  await page.reload();
  await expect(page.getByRole('button',{name:'Reading completed'})).toBeDisabled();
});
