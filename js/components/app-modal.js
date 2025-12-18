// js/components/app-modal.js
Vue.component("app-modal", {
  template: "#tpl-app-modal",
  props: {
    title: { type: String, default: "Konfirmasi" },
    message: { type: String, default: "" },
    confirmText: { type: String, default: "Ya" },
    cancelText: { type: String, default: "Batal" },
  },
});
