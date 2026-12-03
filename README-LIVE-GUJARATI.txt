GURUART STUDIO - LIVE WEBSITE

તમારી Public Website: Render પર Deploy થયા પછી મળતી https://....onrender.com લિંક
Admin / Booking Register: એ જ લિંકના અંતે /admin ઉમેરો.

DEPLOY STEPS (Render)
1. આ ZIP extract કરો.
2. GitHub પર નવું repository બનાવો અને આ folder ની બધી files upload કરો.
3. https://render.com પર account બનાવો અને New > Web Service પસંદ કરો.
4. GitHub repository connect કરો.
5. Runtime Node, Build Command: npm install, Start Command: npm start પસંદ કરો.
6. Environment Variables માં ADMIN_PASSWORD ઉમેરો. ઓછામાં ઓછા 12 અક્ષરનો મજબૂત ખાનગી password રાખો. તેને કોઈને આપશો નહીં.
7. Deploy કરો. Render તમને public URL આપશે.
8. Public URL ખોલીને Website તપાસો. Admin માટે URL પછી /admin લખો અને ઉપર બનાવેલો password નાખો.

IMPORTANT DATA WARNING
આ project હાલમાં bookings.json file માં booking records રાખે છે. Render ની Free Web Service માં local file storage કાયમી નથી; service restart/redeploy થયા પછી booking data ગુમાઈ શકે છે. વાસ્તવિક ગ્રાહક bookings પર આધાર રાખતા પહેલાં persistent disk અથવા managed database (જેમ કે PostgreSQL) જોડવું જરૂરી છે. આ ZIP માં database hosting જોડાયેલું નથી.

SECURITY / USE
- Public home page પર booking register છુપાવેલું છે.
- Public booking form server પર request મોકલે છે.
- Owner register /admin પર છે અને API passwordથી સુરક્ષિત છે.
- Admin password ક્યારેય HTML, GitHub file અથવા public chat માં ન લખવો.
- હાલનું admin UI browser prompt વડે password પૂછે છે; admin URL અન્યો સાથે share ન કરવો.

SEO
- Basic title, description, robots.txt અને sitemap.xml ઉમેર્યા છે.
- Deploy થયા પછી Google Search Console માં URL-prefix property ઉમેરો અને https://YOUR-RENDER-URL/sitemap.xml submit કરો.
