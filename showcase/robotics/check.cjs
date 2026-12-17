// Verify the exact exported HTML in a fresh WebMCP browser session.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const {readFileSync}=require('node:fs')

;(async()=>{
  const file=readFileSync('public/robotics/index.html')
  const sum=createHash('sha256').update(file).digest('hex')
  assert.equal(sum,'2e1d74fade6b1be0cd8f64af92f09cf5ef59b95cdf6d87eb673b7b89f1a9c820')
  const browser=await chromium.launch({args:['--enable-blink-features=WebMCP']})
  try{
    const page=await browser.newPage()
    page.setDefaultTimeout(12000)
    const errors=[],external=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{
      const u=new URL(route.request().url())
      if(u.origin==='http://127.0.0.1:8000'&&u.pathname==='/robotics/')return route.continue()
      if(u.pathname!=='/favicon.ico')external.push(u.href)
      return route.abort()
    })
    const response=await page.goto('http://127.0.0.1:8000/robotics/')
    assert.deepEqual(await response.body(),file)
    assert.equal(await page.locator('li').count(),8)
    assert.equal(await page.locator('li small a').filter({hasText:'Evidence'}).count(),8)
    assert.equal(await page.locator('li small a').count(),23)
    await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(t=>t.name==='list_find'))
    const use=(name,args={})=>page.evaluate(async({name,args})=>{
      const registry=document.modelContext
      const tool=(await registry.getTools()).find(x=>x.name===name)
      const result=await registry.executeTool(tool,args)
      return typeof result==='string'?JSON.parse(result):result
    },{name,args})
    assert.ok((await use('list_sections')).ok)
    const found=await use('list_find',{query:'Deployment Franka'})
    assert.equal(found.total,1)
    const detail=await use('list_get',{id:found.items[0].id})
    assert.equal(detail.name,'Franka ROS 2')
    assert.match(JSON.stringify(detail),/franka_bringup/)
    assert.equal((await use('list_find',{query:'Simulation Gazebo'})).total,1)
    await page.getByRole('searchbox').fill('Deployment')
    assert.equal(await page.locator('li:visible').count(),2)
    await page.setViewportSize({width:390,height:800})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert.deepEqual(errors,[])
    assert.deepEqual(external,[])
    console.log('Robotics HTML verified',sum,browser.version(),detail.name,'in Deployment')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
