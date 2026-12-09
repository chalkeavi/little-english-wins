import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./tests',
  use:{
    baseURL:process.env.AMI_TEST_URL??'http://localhost:3000',
    launchOptions:process.env.AMI_CHROMIUM?{executablePath:process.env.AMI_CHROMIUM}:undefined,
  },
});
