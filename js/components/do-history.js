// js/components/do-history.js
Vue.component("do-history", {
  template: "#tpl-do-history",
  data() {
    return {
      history: [],
    };
  },

  created() {
  this.load();
  this.$root.$on("refresh-history", () => {
    this.load(); // reload tanpa refresh halaman
  });
},

  methods: {
    load() {
      const saved = localStorage.getItem("historyData");
      this.history = saved ? JSON.parse(saved) : [];
    },
    save() {
      localStorage.setItem("historyData", JSON.stringify(this.history));
    },
    detail(item) {
      alert(
        `Detail DO:
Nomor: ${item.nomor}
Nama: ${item.nama}
Paket: ${item.paketNama}
Total: ${this.formatPrice(item.total)}

Status Terbaru: ${item.statusTerbaru || "-"}`
      );
    },
    hapus(i) {
      if (!confirm("Hapus item ini dari histori ?")) return;
      this.history.splice(i, 1);
      this.save();
    },

    formatPrice(n) {
      return "Rp " + Number(n).toLocaleString("id-ID");
    },
    formatDate(t) {
      return new Date(t).toLocaleDateString("id-ID");
    },
  },
});
