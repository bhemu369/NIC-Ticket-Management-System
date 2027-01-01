# PB-02 · Pilot aur account setup ke faisle

**Status:** In review · **Last checked:** 1 January 2027 · **Approvals:** Designated reviewers se pending

PB-02 ke user decisions neeche record hain. Hunar Punjab pilot aur account/evidence rules chune gaye hain; designated reviewers ke formal approvals abhi pending hain. Virus scanning ko abhi defer kiya hai.

## Approval ke liye decisions

| ID | Kya decide karna hai | Review ke liye simple proposal | Status | Kaun approve kare |
| --- | --- | --- | --- | --- |
| D-01a | Pilot project aur support | **Hunar Punjab**; HoD aur sponsor: **Anil Dogra** (Admin unka account set up karega); PM: **Mohammad Kashif**; project lead: **Gurtaran Singh**; team members: **Harvansh** aur **Heemat**. Alag help person nahi hoga; issue ko NICdesk mein ticket bana kar normal flow se handle kiya jayega. | Project/roles, sponsor aur ticket-based help flow user ne confirm kiye; formal approval record baaki | HoD aur PM |
| D-01b | Users report kahan bhejenge | Pilot mein NICdesk ke sign-in ke baad requester portal se report bhejein. Public form ya app ke andar SDK abhi use na ho. SDK future scope mein hi rahega; abhi us par kaam nahi hoga. | NICdesk portal user ne confirm kiya; HoD/PM approval record baaki | HoD aur PM |
| D-01c | Existing NIC Service Desk se relation | NIC Service Desk aur NICdesk alag hain aur inka koi relation/integration nahi hoga. Hunar Punjab pilot users ticket seedha NICdesk mein raise karenge; uske baad ticket role ke mutabiq NICdesk ke normal flow mein chalega. | User ne confirm kiya; HoD/PM approval record baaki | HoD aur PM |
| D-02a | Kaun account bana sakta hai | Requester/user apna account khud bana sakta hai, Google login ya email/password se. NIC email/domain ki pabandi nahi. Admin HoD account division ke liye aur PM/team-member accounts project ke liye set up kar sakta hai. PM apne project mein existing eligible team-member account add karega aur usse turant access milega; invitation accept karna zaroori nahi. Admin PM account setup karega; HoD hi PM ko project mein appoint ya replace karega. Pehla Admin trusted system owner manually set up karega; Admin doosra Admin nahi bana sakta. | User ne rules confirm kiye; formal reviewer record baaki | HoD aur identity owner |
| D-02b | Sign-in ka tareeqa | Requester Google login ya email/password se account bana/sign in kar sake; NIC account ki shart nahi. Email/password account ke liye email verification mandatory nahi. Password reset ke liye user ko registered email access karna hoga. | Google/email-password sign-in aur no mandatory email verification user ne confirm kiye; formal approval baaki | HoD aur identity owner |
| D-02c | Account recover ya band kaise hoga | Email/password user registered email par reset link mang sake aur zaroorat par link dobara bhej sake. Link **30 minutes** valid aur one-time ho. Resend limit: **har minute mein ek**, maximum **5 per ghanta**. Google login user apna Google account recover karega. Agar user apne email account tak nahi pahunch sakta, toh email provider se access recover karna user ki responsibility hai; NICdesk manual email-account recovery nahi karega. Password reset ke baad sab purane sessions logout hon. | User ne reset/resend, expiry, resend limit, email-provider recovery aur logout confirm kiye; formal approval baaki | HoD aur identity owner |
| D-06a | Evidence kaun dekh sakta hai | Evidence optional aur private rahe. Requester apne ticket ki files dekhe; same project ke HoD, PM aur team members bhi attached files dekh saken. Private ticket conversation PM-only rahe. Upload na chale to normal text report phir bhi bhej sakein. | Requester + HoD/PM/team-member file access user ne confirm kiya; formal approval record baaki | Designated reviewers |
| D-06b | File rules aur kitne din rakhenge | JPG/PNG screenshots, PDF/DOCX documents aur XLSX spreadsheets attach kiye ja sakte hain. Har file max **5 MB**; ek ticket mein max **3 files**. Ticket close hone ke **6 months baad** attached files delete hon. Virus scanning abhi defer hai; file type/size validation phir bhi lagegi. Withdrawal aur legal/records hold ka process reviewer review ke liye baaki hai. | Formats, size/count aur 6-month retention user ne confirm kiye; virus scan deferred; formal approval baaki | Designated reviewers |
| D-06c | Voice recording aur accessibility | Hunar Punjab pilot mein voice recording nahi hogi. Text, screenshots aur documents ka accessible option rahega. | Pilot ke liye user ne voice mana ki; future mein enable karne ke liye alag approval chahiye | Designated reviewers |
| D-06d | Notifications ke channels | Ticket updates/replies NICdesk ke andar aur registered email par dono jagah notify hon. Email mein sirf alert aur secure NICdesk link ho; private report text ya attached files nahi. | User ne email alerts aur alert+link format confirm kiya; formal reviewer record baaki | Designated reviewers |

Yeh proposals hain, final policy nahi. Reviewers alag option chunein to us decision ko record karke zaroori PRD/SRS/API docs update karein.

## S-01 ke chaar checks

- **PM nahi ho:** Mohammad Kashif unavailable hon ya PM role khaali ho toh Anil Dogra temporary oversight karein aur replacement PM appoint karein. PM role fill hone tak project par naya ticket/work accept nahi hoga; HoD ko PM ke private-ticket permissions automatically nahi milenge.
- **Team membership:** PM eligible account add kare toh project access turant mile. Removal se access turant revoke ho; dobara add karne par naya membership revision ho.
- **Private reports:** Staff side par private ticket details aur replies managing PM sambhale. Requester apni files dekhe; HoD, PM aur project team members apne authorized project ki attached files dekh saken. Isse unhe private conversation access nahi milta.
- **Project archive:** Archive se pehle handover owner tay ho. Archive karne se records delete na hon; har user ko sirf apne allowed records ka access rahe.

Pilot mein sirf authenticated aur individually approved participants hon. Approvals aur production readiness se pehle development mein synthetic/test data hi use ho.

## Approval record

Review ke baad har row fill karein. Approval ka reference meeting record ya authorized system mein rakhein. Yahan personal identity details ya secrets na likhein.

| Faisle | Reviewer | Nateeja (Approved / Changes chahiye / Rejected) | Shart ya wajah | Approval reference | Date |
| --- | --- | --- | --- | --- | --- |
| D-01a–c | — | Pending | — | — | — |
| D-02a–c | — | Pending | — | — | — |
| D-06a–d | — | Pending | — | — | — |
| S-01 | — | Pending | — | — | — |

## Abhi kya missing hai

| Missing cheez | Agla kaam | Owner |
| --- | --- | --- |
| D-02 formal approval | Google/email-password signup, reset-link rules aur Admin provisioning ko HoD/identity owner approve karein. | HoD / identity owner |
| D-06 formal approval | File access, limits, 6-month retention, email alert+link aur voice-off ko designated reviewers approve karein. Virus scanning deferred hai; withdrawal/legal-hold rules reviewer ke paas baaki hain. | Designated reviewers |
| S-01 checks | PM cover, immediate membership grant, private ticket boundary aur archive handover confirm karein. | HoD / PM / designated reviewers |

## Jab tak approval na mile

- Live NIC users ko onboard na karein; live NIC reports ya evidence na daalein.
- Live onboarding ya NIC data use na karein jab tak approvals aur production readiness complete na ho. Voice recording aur virus scanning abhi enabled nahi hain.
- PB-03 sirf approved decisions implement kare. Missing policy khud se assume na kare.

PB-02 ko **Done** tabhi mark karein jab reviewers decisions approve/resolve kar dein, approval record fill ho, S-01 confirm ho aur zaroori authoritative docs update ho jaayein. Pending cheez approval nahi hoti.

**Implementation dependency:** Current verified database migration still requires membership invitation acceptance. PB-06 needs a new reviewed migration for immediate active membership; the verified baseline remains unchanged until then.
