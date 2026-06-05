this is a chrome extension for bulk messaging on whatsapp web. it will inject a panel on the right side of the screen and also a dashboard painel where user will manage items and flux.
- App uses PT-BR as default language
the extension should have the following features:

- save media as ITEMS, like audio, message text, images, so user can make a flux based on a "gatilho", and the fluxo its a pilha of items that can be interval between then.
- import contacts from a csv file.
- send messages to multiple contacts at once.
- send messages in a specific time interval.
- see the status of each message.

use wppconnect-team/wa-js as the main library to send messages

@crxjs/vite-plugin should be used to build the extension to make possible to run in dev mode

All components must use primereact components and no custom colors or style should be made, so everything can be changed using primereact theme.

This app is suppose to be super simple to use, very clean.

Dont add unecessary comments to the code, just the ones that are really necessary.