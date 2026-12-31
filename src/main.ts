import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

// Warm the Cyrillic face before the first language switch.
void document.fonts.load('22px "Ultra Cyrillic"', 'Машины').catch(() => {})

createApp(App).mount('#app')
