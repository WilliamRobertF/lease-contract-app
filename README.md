# Lease Contract App

A mobile app for writing residential lease contracts in Brazil. It runs entirely on the phone, with no account and no server.

I built it to solve a real problem and to learn React Native and Expo along the way. It's open source under the MIT license, so use it, change it or learn from it however you like.

## What it does

You save landlord profiles and property details once, pick a contract template, fill in the tenant and guarantor information, and export the result as a PDF. Clauses have their own screen, and every generated contract stays in a list on the device. You can also export and import all your data as a backup.

The interface is available in Portuguese, English and Spanish.

## Privacy

Everything is stored locally with AsyncStorage. The only external request is the ZIP code lookup: when you type the ZIP in the property form, only the ZIP is sent to ViaCEP to return street, neighborhood, city and state. If the lookup fails or you are offline, you type the address manually. Nothing else is sent to a server.

## Running it

```
npm install
npm start
```

This opens the Expo dev server. To build and run the native app, use `npm run android` or `npm run ios` (you'll need Android Studio or Xcode set up).

## Stack

React Native with Expo (SDK 54) and TypeScript. Forms use Formik and Yup, navigation uses React Navigation, translations use i18next, and the PDFs are generated with expo-print.

## License

MIT. See the LICENSE file.

## Legal notice

This app does not replace legal advice. Every contract it generates should be reviewed by a professional before it is signed.
