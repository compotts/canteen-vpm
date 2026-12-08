import type { UpdateText } from "@/types/api";

export const DEFAULT_PRIVACY_POLICY: UpdateText = {
  ru: `## Политика конфиденциальности и условия использования

Актуально с даты публикации

### Какие данные используются

Для входа и работы сервиса используются имя пользователя и пароль от учетной записи столовой. Если включена функция «Запомнить меня», эти данные сохраняются в браузере на вашем устройстве, чтобы не вводить их повторно.

Сервис сохраняет историю заказов: дату меню, выбранные блюда, количество порций, цены, сумму заказа, дату создания и дату изменения. История нужна для просмотра и изменения прошлых заказов.

Избранные блюда сохраняются за вашим именем пользователя, чтобы показывать их на разных устройствах.

Если вы включаете напоминания, сохраняется техническая push-подписка браузера. Она включает адрес подписки, технические ключи, язык интерфейса, имя пользователя и состояние подписки. Эти данные нужны только для отправки напоминаний о заказах.

При отправке сообщения через форму обратной связи сохраняются текст сообщения, имя пользователя, IP-адрес, User-Agent браузера и дата отправки. Эти данные нужны для ответа на сообщение и защиты сервиса от злоупотреблений.

Административные действия записываются в журнал. В журнале могут быть имя пользователя, категория действия, действие, объект изменения, дополнительные сведения и дата действия.

### Сервисы и передача данных

Приложение размещается с использованием Vercel. Данные приложения хранятся в базе Neon PostgreSQL. Фотографии и файлы могут храниться в Vercel Blob.

Для входа, получения меню и обработки заказов используются сайт столовой valgykla.vpm.lt. В этот сервис передаются логин и пароль, а также сведения о заказе, необходимые для его обработки.

В приложении не используются рекламные трекеры и сервисы аналитики.

### Как долго хранятся данные

История заказов хранится до ее удаления администратором сайта.

Избранные блюда хранятся до их удаления пользователем.

Push-подписка хранится до отключения уведомлений пользователем.

Сообщения обратной связи, IP-адрес и User-Agent хранятся до удаления администратором сайта.

Административный журнал хранится без установленного автоматического срока удаления.

### Ваши действия

Вы можете отключить уведомления в настройках, удалить отдельные заказы или очистить историю, а также удалить избранные блюда. Для запроса на удаление или получения сведений о сохраненных данных напишите на goldensovet@gmail.com.

### Условия использования

Используйте приложение только для просмотра меню, оформления заказов, работы с историей и получения напоминаний. Не пытайтесь получить доступ к чужим данным, нарушить работу приложения или отправлять через обратную связь незаконные материалы.

Меню, цены и доступность блюд поступают от сайта столовой. Перед оформлением заказа проверяйте состав и сумму заказа.

Уведомления работают только после разрешения браузера. Их можно отключить в настройках приложения или в настройках браузера.

Пользователи младше 18 лет могут пользоваться приложением с учетом правил школы и под ответственностью родителей или законных представителей, если это требуется школьными правилами.

Используя приложение после публикации этой страницы, вы подтверждаете, что прочитали эту информацию и согласны с условиями использования. Содержание страницы может изменяться. Дата последнего изменения указывается внизу страницы.`,
  lt: `## Privatumo politika ir naudojimo sąlygos

Galioja nuo paskelbimo dienos

### Kokie duomenys naudojami

Prisijungimui ir paslaugai naudojami valgyklos paskyros naudotojo vardas ir slaptažodis. Jei įjungta funkcija „Prisiminti mane“, šie duomenys išsaugomi jūsų įrenginio naršyklėje, kad jų nereikėtų įvesti dar kartą.

Paslauga saugo užsakymų istoriją: meniu datą, pasirinktus patiekalus, porcijų skaičių, kainas, užsakymo sumą, sukūrimo ir pakeitimo laiką. Istorija reikalinga ankstesniems užsakymams peržiūrėti ir keisti.

Mėgstami patiekalai saugomi pagal jūsų naudotojo vardą, kad juos galėtumėte matyti skirtinguose įrenginiuose.

Įjungus priminimus, saugoma techninė naršyklės push prenumerata. Ji apima prenumeratos adresą, techninius raktus, sąsajos kalbą, naudotojo vardą ir prenumeratos būseną. Šie duomenys naudojami tik priminimams apie užsakymus siųsti.

Siunčiant pranešimą per atsiliepimų formą saugomas pranešimo tekstas, naudotojo vardas, IP adresas, naršyklės User-Agent ir išsiuntimo data. Šie duomenys reikalingi atsakymui ir paslaugos apsaugai nuo piktnaudžiavimo.

Administratoriaus veiksmai įrašomi į žurnalą. Jame gali būti naudotojo vardas, veiksmo kategorija, veiksmas, keičiamas objektas, papildoma informacija ir veiksmo data.

### Paslaugos ir duomenų perdavimas

Programa talpinama naudojant Vercel. Programos duomenys saugomi Neon PostgreSQL duomenų bazėje. Nuotraukos ir failai gali būti saugomi Vercel Blob.

Prisijungimui, meniu gavimui ir užsakymų apdorojimui naudojama valgyklos svetainė valgykla.vpm.lt. Jai perduodamas naudotojo vardas ir slaptažodis bei užsakymui apdoroti reikalinga informacija.

Programoje nenaudojami reklaminiai sekimo įrankiai ir analitikos paslaugos.

### Kiek laiko saugomi duomenys

Užsakymų istorija saugoma tol, kol ją ištrina svetainės administratorius.

Mėgstami patiekalai saugomi tol, kol juos ištrina naudotojas.

Push prenumerata saugoma tol, kol naudotojas išjungia pranešimus.

Atsiliepimai, IP adresas ir User-Agent saugomi tol, kol juos ištrina administratorius.

Administratoriaus žurnalas saugomas be automatinio ištrynimo termino.

### Jūsų veiksmai

Pranešimus galite išjungti nustatymuose, ištrinti užsakymus ar visą istoriją bei pašalinti mėgstamus patiekalus. Dėl duomenų ištrynimo ar informacijos apie saugomus duomenis kreipkitės el. paštu goldensovet@gmail.com.

### Naudojimo sąlygos

Programą naudokite tik meniu peržiūrai, užsakymams, istorijai ir priminimams. Nebandykite pasiekti kitų asmenų duomenų, trikdyti programos veikimo ar siųsti neteisėtos medžiagos.

Meniu, kainos ir patiekalų prieinamumas gaunami iš valgyklos svetainės. Prieš pateikdami užsakymą patikrinkite jo sudėtį ir sumą.

Pranešimai veikia tik leidus naršyklei. Juos galite išjungti programos arba naršyklės nustatymuose.

Jaunesni nei 18 metų naudotojai gali naudotis programa pagal mokyklos taisykles ir, jei to reikalauja mokyklos taisyklės, tėvų arba teisėtų atstovų atsakomybe.

Naudodamiesi programa po šio puslapio paskelbimo patvirtinate, kad perskaitėte šią informaciją ir sutinkate su naudojimo sąlygomis. Turinys gali būti keičiamas. Paskutinio pakeitimo data nurodoma puslapio apačioje.`,
  en: `## Privacy policy and terms of use

Effective from the date of publication

### What data is used

The service uses the canteen account username and password for sign-in and operation. If “Remember me” is enabled, these details are saved in your device browser so you do not have to enter them again.

The service stores order history: menu date, selected dishes, portion quantities, prices, order total, creation date and modification date. This history is used to view and change previous orders.

Favorite dishes are stored under your username so they can be shown on different devices.

When reminders are enabled, the service stores the browser push subscription. It includes the subscription endpoint, technical keys, interface language, username and subscription status. This data is used only to send order reminders.

When you send feedback, the service stores the message, username, IP address, browser User-Agent and submission date. This data is used to respond to the message and protect the service from abuse.

Administrative actions are recorded in an activity log. The log may contain a username, action category, action, changed object, additional details and action date.

### Services and data sharing

The application is hosted using Vercel. Application data is stored in a Neon PostgreSQL database. Photos and files may be stored in Vercel Blob.

The canteen website valgykla.vpm.lt is used for sign-in, menu retrieval and order processing. The username and password and the order details needed for processing are sent to that service.

The application does not use advertising trackers or analytics services.

### How long data is stored

Order history is stored until it is deleted by the website administrator.

Favorite dishes are stored until they are deleted by the user.

The push subscription is stored until the user disables notifications.

Feedback, IP address and User-Agent are stored until deleted by the administrator.

The administrative log is stored without an automatic deletion period.

### Your actions

You can disable notifications in settings, delete individual orders or clear the history, and remove favorite dishes. To request deletion or information about stored data, email goldensovet@gmail.com.

### Terms of use

Use the application only to view the menu, place orders, manage history and receive reminders. Do not try to access other users’ data, disrupt the application or send unlawful material through feedback.

Menus, prices and dish availability come from the canteen website. Check the order contents and total before submitting an order.

Notifications work only after browser permission is granted. They can be disabled in the application settings or browser settings.

Users under 18 may use the application in accordance with school rules and, where required by those rules, under the responsibility of a parent or legal representative.

By using the application after this page is published, you confirm that you have read this information and agree to the terms of use. The content may change. The last edited date is shown at the bottom of the page.`,
};
