const test=require('node:test')
const assert=require('node:assert/strict')
const review=require('./engine.js')
const example='Build a modern three-page website with a contact form ASAP. I’ll supply the photos.'
const has=(s,k,t)=>review(s).rows.some(r=>r.kind===k && (r.quote===t||r.text===t))
const tasks=s=>review(s).tasks.join('\n')
const qs=s=>review(s).questions.join('\n')
test('Round 1 request produces exactly two deliverables',()=>{
 assert.deepEqual(review(example).tasks,['Build a three-page website','Add a contact form'])
})
test('Exact evidence offsets, including Unicode and repeated terms',()=>{
 const s='🌐 '+example+' ASAP. Add a contact form.'
 const rows=review(s).rows
 for(const {start,quote} of rows)if(quote)assert.equal(s.slice(start,start+quote.length),quote)
 assert.equal(new Set(rows.filter(r=>r.quote==='ASAP').map(r=>r.start)).size,2)
})
test('Flags style and timing',()=>{for(const q of ['modern','ASAP'])assert.ok(has(example,'unclear',q))})
test('Asks for destination, approval and page names',()=>{
 for(const q of ['Form destination','Page names','Approval criteria'])assert.ok(has(example,'missing',q))
 assert.match(qs(example),/form submissions/)
})
test('Client-supplied logo is not a build task',()=>{
 const s='Build a website. I will supply the logo.'
 assert.ok(has(s,'confirmed','I will supply the logo'))
 assert.doesNotMatch(tasks(s),/logo/)
})
test('Exclusion and clause reset',()=>{
 const s='No contact form but add a gallery.'
 assert.ok(has(s,'excluded','No contact form'));assert.match(tasks(s),/gallery/)
 assert.doesNotMatch(tasks(s),/form/)
})
test('Postfix and contracted negation',()=>{
 for(const s of ["I don't need a blog.","A blog is not required.","Without a blog."])assert.equal(tasks(s),'')
})
test('Later work stays out of scope',()=>{
 const s='Make a landing page. Maybe add a newsletter later.'
 assert.ok(has(s,'unclear','newsletter'));assert.doesNotMatch(tasks(s),/newsletter/)
})
test('Conflicting feature requests stay off the checklist',()=>{
 assert.equal(tasks('Add a blog. No blog. Add a blog.'),'')
})
test('Explicit launch date',()=>assert.ok(has('Launch by 20 May 2027.','confirmed','Launch by 20 May 2027')))
test('Multiple dates stay unresolved',()=>{
 const s='Website by 10 March or 15 March.'
 assert.match(qs(s),/final deadline/)
 assert.equal(review(s).rows.filter(r=>r.tag==='date'&&r.kind==='confirmed').length,0)
 assert.match(tasks(s),/Website/)
})
test('Currency and deadline',()=>{
 const s='Build a site by 2027-01-15. Budget ₹45,000.'
 assert.ok(has(s,'confirmed','₹45,000'))
 assert.doesNotMatch(qs(s),/budget|target delivery/)
})
test('Booking prompts',()=>assert.match(qs('Need appointment booking.'),/time slots/))
test('Store and product scope',()=>assert.match(qs('Build an online store.'),/products/))
test('Named pages',()=>assert.ok(has('Three pages: Home, About and Contact.','confirmed','Home, About and Contact')))
test('No guessed scope for an unknown request',()=>{assert.equal(tasks('Hello there'),'');assert.match(qs('Hello there'),/what should we build/i)})
test('Rejects empty, symbols and oversized input',()=>{for(const s of ['','    ','!?','a'.repeat(4001)])assert.throws(()=>review(s))})
test('The word like in a polite request is not a design reference',()=>assert.ok(!has('I would like a website.','unclear','like a')))
test('Question templates differ by request',()=>assert.notEqual(qs('Build a gallery.'),qs('Add checkout.')))
test('Plain text with markup keeps source positions',()=>{
 const s='<h1>My shop</h1> needs a contact form'
 const row=review(s).rows.find(r=>r.quote==='contact form')
 assert.equal(row.start,s.indexOf('contact form'))
})

const lang=require('./language.js')
test('Hinglish website count preserves exact quote',()=>{
 const s='Mujhe teen page ki website chahiye.'
 assert.ok(has(s,'confirmed','teen page ki website'))
 assert.deepEqual(review(s).tasks,['Build a 3-page website'])
})
test('Hinglish negation stays off the checklist',()=>{
 const s='Blog nahi chahiye aur gallery bhi nahi chahiye. Contact form add karo.'
 assert.ok(has(s,'excluded','Blog nahi chahiye'))
 assert.doesNotMatch(tasks(s),/blog|gallery/i)
 assert.match(tasks(s),/contact form/i)
})
test('Hinglish responsibilities preserve supplied words',()=>{
 for(const s of ['Photos main de dunga','Main logo aur photos bhejungi','Text hum denge']){
   assert.ok(has(s,'confirmed',s))
   assert.equal(tasks(s),'')
 }
})
test('Hinglish timing is not a date',()=>{assert.ok(has('Jaldi chahiye','unclear','Jaldi'))})
test('Hinglish duration and date',()=>{
 assert.ok(has('7 din mein bana do','confirmed','7 din mein'))
 assert.ok(has('Website 15 Jan tak chahiye','confirmed','15 Jan tak'))
})
test('Hinglish budget amounts',()=>{
 for(const q of ['15 hazaar','20k','10,000 rupaye','₹1 lakh'])assert.ok(has('Budget '+q+' hai','confirmed',q),q)
})
test('Deferred Hinglish work is not confirmed',()=>{
 assert.ok(has('Newsletter shayad baad mein add karein.','unclear','Newsletter'))
 assert.equal(tasks('Newsletter shayad baad mein add karein.'),'')
})
test('Four Hinglish examples generate translated client questions and tasks',()=>{
 for(const s of lang.examples){
   const r=review(s)
   assert.ok(r.tasks.length>0 && r.questions.length>0)
   for(const key of ['tasks','questions'])for(const text of r[key])assert.notEqual(lang.localize({text},key),text)
   for(const row of r.rows)if(row.quote)assert.equal(s.slice(row.start,row.start+row.quote.length),row.quote)
 }
})
test('Manual edits and quotes survive language changes',()=>{
 assert.equal(lang.localize({text:'Add a blog',edited:true},'tasks'),'Add a blog')
 assert.equal(lang.localize({text:'Pages',quote:'Pages'},'confirmed'),'Pages')
})
test('A client can receive the follow-up in Hinglish',()=>{
 const q=review('Jaldi contact form chahiye').questions.map(text=>lang.localize({text},'questions'))
 assert.ok(q.includes('Form submit hone par details kahan bhejni hain?'))
 assert.ok(q.includes('Project kis exact date tak chahiye?'))
})
