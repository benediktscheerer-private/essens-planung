import { getStore } from '@netlify/blobs';
import { makeHandler } from '../../shared/server.mjs';
export default makeHandler({getStore:()=>getStore({name:'family-meal-planner-v1',consistency:'strong',region:'eu-central-1'}),password:()=>process.env.FAMILY_PASSWORD});
