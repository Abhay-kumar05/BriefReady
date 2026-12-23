// Only interface strings and generated templates are translated. Never translate raw quotes or edits.
const BriefLanguage = (() => {
const labels={
 'Workspace':'Workspace','History':'History','Help':'Madad','New brief':'Naya brief',
 'New project brief':'Naya project brief','Rename brief':'Naam badlo','Save':'Save karo','Export':'Export',
 'Download text':'Text download karo','Print or save PDF':'Print ya PDF save karo','Client request':'Client ka message',
 'Paste':'Paste karo','Clear':'Hatao','Edit':'Badlo','Project brief':'Project brief','Copy brief':'Brief copy karo',
 'Review request':'Request check karo','Update brief':'Brief update karo',
 'Try an example':'Example try karo','Source notes':'Original message','Revise request':'Request badlo',
 'Your brief will appear here':'Tumhara brief yahan dikhega',
 'Review a request to see confirmed requirements,':'Request check karo. Yahan requirements,',
 'open questions and a deliverables checklist.':'sawaal aur kaam ki checklist dikhegi.',
 'Requests stay in this browser. Only briefs you save are kept.':'Message isi browser mein rehta hai. Sirf Save karne par brief History mein rahega.',
 'Paste a client email, chat or project request here…':'Client ka email, chat ya project request yahan paste karo…',
 'Website redesign':'Website redesign','Online store':'Online store','Design portfolio':'Design portfolio','Booking site':'Booking website',
 'A three-page site with a contact form':'Teen page ki site aur contact form',
 'A product catalog, cart and checkout':'Product catalog, cart aur checkout',
 'A gallery with testimonials':'Gallery aur client reviews','An appointment calendar for mobile':'Mobile par appointment booking',
 'Confirmed requirements':'Pakka kya chahiye','Unclear wording':'Kya clear nahi hai','Missing decisions':'Kya tay karna hai',
 'Out of scope':'Kya nahi chahiye','Deliverables checklist':'Kaam ki checklist','Client questions':'Client se sawaal',
 'Confirmed':'Pakka','Unclear':'Clear nahi','Excluded':'Nahi chahiye','Missing':'Baaki',
 'Findings':'Details','Checklist':'Checklist','Questions':'Sawaal','Copy questions':'Sawaal copy karo',
 'Original request':'Client ka original message','Add':'Jodo','Edit item':'Item badlo','Delete':'Delete karo',
 'Done':'Ho gaya','Cancel':'Cancel','Open':'Kholo','Got it':'Samajh gaya','Save brief':'Brief save karo',
 'Project name':'Project ka naam','Rename':'Naam badlo','Save to history':'History mein save karo',
 'Brief opened':'Brief khul gaya','Questions copied':'Sawaal copy ho gaye','Brief copied':'Brief copy ho gaya',
 'Add a question first.':'Pehle ek sawaal jodo.','Review the request first.':'Pehle request check karo.',
 'Select an underlined finding or a quote to see where it came from. Check this draft against the request before sharing.':'Underline ya quote par click karke original message mein woh hissa dekho. Share karne se pehle brief check kar lo.',
 'Show in original request':'Original message mein dekho','No items yet.':'Abhi koi item nahi hai.',
 'No clear requirement matched. Check the message and add any confirmed work.':'Koi pakki requirement nahi mili. Message dekhkar jo kaam tay hai, woh jodo.',
 'Add finding':'Detail jodo','Edit finding':'Detail badlo','Add deliverable':'Kaam jodo','Edit deliverable':'Kaam badlo',
 'Add question':'Sawaal jodo','Edit question':'Sawaal badlo','Finding type':'Detail ki category','Item text':'Item ka text',
 'Changes here leave the checklist and questions as written. Review those separately.':'Checklist aur sawaal alag se check karo. Yahan ke edits se woh nahi badlenge.',
 'Replace request?':'Request badalni hai?','The example will replace what you typed.':'Tumhare message ki jagah example aa jayega.',
 'Use example':'Example chuno','Clipboard is empty.':'Clipboard khaali hai.',
 'Use Ctrl+V, ⌘V or long-press to paste in the box.':'Paste karne ke liye Ctrl+V, ⌘V ya long-press karo.',
 'Use Ctrl+C, ⌘C or long-press to copy.':'Copy karne ke liye Ctrl+C, ⌘C ya long-press karo.',
 'Copy manually':'Khud copy karo','Enter some text.':'Kuch text likho.','Name the brief first.':'Pehle brief ka naam likho.',
 'Start a new brief?':'Naya brief shuru karein?','Start over':'Shuru karo',
 'Any unsaved changes will be lost. Saved briefs stay in History.':'Unsaved changes hat jayenge. Saved briefs History mein rahenge.',
 'Regenerate this brief?':'Brief dobara banayein?','Reviewing the changed request will replace the current findings, tasks and questions.':'Nayi request check karne se purani details, checklist aur sawaal badal jayenge.',
 'Open this brief?':'Yeh brief kholein?','Any unsaved changes in the workspace will be lost.':'Unsaved changes hat jayenge.',
 'Saved in this browser only.':'Sirf isi browser mein save hai.',
 'No saved briefs yet. Select Save after reviewing a request to keep it in this browser.':'Abhi koi saved brief nahi hai. Request check karne ke baad Save karo.',
 'This saves the request and brief in this browser only. Anyone using this profile can open it.':'Message aur brief isi browser mein save honge. Is profile ko use karne wale log unhe dekh sakte hain.',
 'Delete saved brief?':'Saved brief delete karein?','Saved to history on this device':'Is device par History mein save ho gaya',
 'History is unavailable in this browser. Try exporting instead.':'Is browser mein History available nahi hai. Export try karo.',
 'Could not save locally. Download a copy instead.':'Save nahi ho paya. Ek copy download kar lo.',
 'Shorten the request to 4,000 characters or less.':'Request 4,000 characters tak rakho.',
 'Enter a project request of up to 4,000 characters.':'Project request likho. Limit 4,000 characters hai.',
 'How to use BriefReady':'BriefReady kaise use karein','Close dialog':'Band karo','Text to copy':'Copy karne ka text',
 'Brief sections':'Brief ke hisse'
}
const prompts={
 'Which reference or design details should guide the visual style?':'Design ke liye koi example ya reference website share kar sakte hain?',
 'What is the exact delivery date?':'Project kis exact date tak chahiye?',
 'What budget range and currency should we plan for?':'Aapka budget kitna hai aur kis currency mein hai?',
 'How many items do you need, and which ones are essential?':'Kitne items chahiye aur unmein se kaun se zaroori hain?',
 'Which materials will you supply?':'Aap kaun se photos, text ya files denge?',
 'Which date is the final deadline, and what is due on each date?':'Final deadline kaunsi hai aur kis date tak kya ready hona chahiye?',
 'When does the delivery period start?':'Delivery ka time kab se count karein?',
 'Which currency is the budget in?':'Budget kis currency mein hai?',
 'What should we build, and what should the finished result do?':'Aapko kya banwana hai aur usmein kya kaam hona chahiye?',
 'Which pages should the site include?':'Website mein kaun se pages chahiye?',
 'How many pages do you need, and what are their names?':'Kitne pages chahiye aur unke naam kya hain?',
 'Where should form submissions go?':'Form submit hone par details kahan bhejni hain?',
 'How many products should be available at launch?':'Launch par kitne products dikhne chahiye?',
 'Which payment provider and currency should checkout use?':'Checkout ke liye kaunsa payment provider aur kaunsi currency chahiye?',
 'Which time slots can visitors book, and how should bookings be confirmed?':'Kaun se time slots book kar sakte hain aur booking kaise confirm hogi?',
 'Which user roles and permissions do you need?':'Kis user ko kaunsa access milna chahiye?',
 'What is the target delivery date?':'Project kab tak ready chahiye?',
 'Who will supply the text, images and brand assets?':'Text, photos aur logo kaun dega?',
 'What will you check before approving the work?':'Final approval se pehle aap kya check karenge?',
 'Who will use the finished product?':'Is product ko kaun use karega?'
}
const fields={
 'Main deliverable':'Main kaam','Page names':'Pages ke naam','Page count and names':'Pages ki ginti aur naam',
 'Form destination':'Form ki details kahan jayengi','Catalog size':'Products ki ginti','Payment method':'Payment ka tareeka',
 'Booking rules':'Booking ke rules','Account permissions':'Kisko kya access milega','Exact delivery date':'Delivery ki exact date',
 'Delivery date':'Delivery ki date','Content ownership':'Content kaun dega','Budget range':'Budget ki range',
 'Visual reference':'Design ka reference','Approval criteria':'Approval ke liye zaroori cheezein',
 'Visual style':'Design ka look','Timing':'Kab tak chahiye','Budget':'Budget','Quantity or scope':'Kitna kaam hai',
 'Success criteria':'Result kaise check hoga','Amount':'Rakam','Date':'Tareekh','Pages':'Pages',
 'Delivery period':'Delivery ka time','Form routing':'Form ki details','Client responsibility':'Client ki zimmedari'
}
const examples=[
 'Mujhe ek modern teen page ki website jaldi chahiye. Contact form bhi chahiye. Photos main de dunga.',
 'Humein 15 March tak ek clean online store chahiye. Product catalog, shopping cart aur Stripe checkout add karo. Blog nahi chahiye. Budget ₹45,000 hai.',
 'Ek minimalist portfolio website chahiye jisme gallery aur testimonials hon. Newsletter shayad baad mein add karein. Main photos bhejungi.',
 'Mobile-friendly website par appointment booking chahiye. Jaldi bana do. Online payments nahi chahiye. Text hum denge.'
]
const tips=[
 ['Message paste karo. ', 'English ya Hinglish mein website ki request likho ya example chuno. Private details hata kar Request check karo dabao.'],
 ['Details check karo. ', 'Underline ya quote par click karke client ke words dekho. Pencil se item badlo, doosri category mein bhejo ya delete karo.'],
 ['Reply banao. ', 'Checklist aur sawaal alag se check karo. Sawaal copy karo se sirf sawaal copy honge. Poore brief mein client ka message bhi hoga.'],
 ['Khud decide karo kya save karna hai. ', 'Save karne par brief is browser ki History mein rahega. Is profile ka koi bhi user use dekh sakta hai. Refresh se unsaved draft hat jayega.']
]
function localize(row,key){
 const text=row.text
 if(row.edited||row.quote===text)return text
 if(key==='questions'){
   if(Object.hasOwn(prompts,text))return prompts[text]
   return text.replace(/^Should “(.+)” be included in this version\?$/u,'Kya is version mein “$1” chahiye?')
              .replace(/^What would “(.+)” mean in a test we can run\?$/u,'Aapke liye “$1” ka matlab kya hai aur use kaise check karein?')
 }
 if(key==='tasks'){
   const value=text.replace(/^(Build|Design|Include|Add) (?:an? )?/,'').replace(/^(\d+)-page /,'$1 page ki ')
   if(/^Make the layout /.test(text))return 'Layout ko '+text.slice(16)+' banao'
   if(/^Build /.test(text))return value+' banao'
   if(/^Design /.test(text))return value+' design karo'
   return value+' add karo'
 }
 if(Object.hasOwn(fields,text))return fields[text]
 const head=text.split(' — ')[0]
 if(Object.hasOwn(fields,head)&&row.quote)return fields[head]+' — '+row.quote
 if(text.startsWith('Check scope of “'))return 'Confirm karo ki “'+row.quote+'” chahiye ya nahi'
 return text
}
return {labels,examples,tips,localize}
})()
if(typeof module!=='undefined')module.exports=BriefLanguage
