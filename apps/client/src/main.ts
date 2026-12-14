import { createApp } from "vue";
import App from "./App.vue";
import ClientPlaytest from "./ClientPlaytest.vue";
import "./style.css";

const rootComponent = window.location.pathname.replace(/\/$/, "") === "/playtest"
	? ClientPlaytest
	: App;

createApp(rootComponent).mount("#app");