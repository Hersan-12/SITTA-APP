// js/components/status-badge.js
Vue.component("status-badge", {
  template: "#tpl-status-badge",
  props: {
    qty: { type: Number, required: true },
    safety: { type: Number, required: true },
    catatanHtml: { type: String, default: "" },
  },
  computed: {
    statusClass() {
      if (this.qty === 0) return "status-kosong";
      if (this.qty < this.safety) return "status-menipis";
      return "status-aman";
    },
    label() {
      if (this.qty === 0) return "Kosong";
      if (this.qty < this.safety) return "Menipis";
      return "Aman";
    },
    plainCatatan() {
      return this.catatanHtml.replace(/<[^>]*>/g, "");
    },
  },
});
