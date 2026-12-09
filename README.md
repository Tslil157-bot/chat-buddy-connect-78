# NXT Chat

צור צ'אט חכם שמשולב באתר או בלינק WhatsApp, שמתאים למספר סוגי עסקים: חנות פירות, נדל"ן, אמבולנס ושירותים, מוקד מכירות סלולר. הצ'אט צריך לשלב את הפיצ'רים הבאים:

1️⃣ זיהוי נטישה (Exit Intent):

הצ'אט מזהה אם גולש עומד לצאת מהאתר.

הצ'אט פותח שיחה אישית בהתאם לסוג העסק:

חנות פירות: "רגע לפני שאתה יוצא 🙂, רוצה שנכין לך סל פירות מוכן או מבצע היום?"

נדל"ן: "רגע לפני שאתה יוצא 🙂, רוצה לר ...

Show more

Thought for 13s

הבקשה רחבה מאוד. אתמקד בפיצ'רים שניתן לממש כרגע בצד הלקוח, ואסביר מה דורש backend.

הוסיף צ׳אט ווידג׳ט מובנה



Add real estate business config

Build exit intent detection

Build persistent chat widget

Add WhatsApp send functionality

Add idle reminder messages

Details

Preview

הוספתי את כל הפיצ'רים המבוקשים:

🏠 נדל"ן - סוג עסק חדש עם תסריטים לחיפוש נכס, סוג עסקה, תקציב, קביעת פגישה וחתימה דיגיטלית

🚪 זיהוי נטישה (Exit Intent) - כשהגולש מזיז את העכבר מחוץ לחלון, צץ מסך אישי עם הודעה מותאמת לעסק

💬 ווידג'ט צף - רכיב ChatWidget שנצמד לפינת המסך + קוד הטמעה מוכן לכל אתר

📱 WhatsApp - כפתור בדאשבורד לשליחת פרטי ליד/הזמנה ישירות ב-WhatsApp + לינקים בדף ההטמעה

⏰ תזכורת אי-פעילות - אם הלקוח לא פעיל 30 שניות, הצ'אט שולח הודעת תזכורת אוטומטית

🔗 דף הטמעה מורחב - כולל 4 שיטות: לינק ישיר, iframe, ווידג'ט צף (script), ו-WhatsApp

לשמירת נתונים במסד נתונים, שליחת התראות אוטומטיות, וניהול AI - יש צורך בהפעלת Lovable Cloud.

12 במרץat 5:35

תן אופציות תשובות לשאלות שהלקוח לא יצטרך להקליד

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://chat-buddy-connect-78.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/130bee45-dd88-4414-a07b-050a37cbf084).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
