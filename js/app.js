new Vue({
  el: "#app",
  data: {
    isAuthenticated: false,
    theme: localStorage.getItem("theme") || "dark",
    tab: "stok", // default sebelum override
    modal: {
      visible: false,
      title: "",
      message: "",
      confirmText: "",
      cancelText: "",
      onConfirm: null,
    },
  },

  created() {
    // Persist login state
    const loginState = localStorage.getItem("isAuthenticated");
    if (loginState === "true") {
      this.isAuthenticated = true;
    }

    // Persist last active tab
    const savedTab = localStorage.getItem("activeTab");
    if (savedTab) {
      this.tab = savedTab;
    }

    // Apply saved theme
    document.body.classList.toggle("light", this.theme === "light");

    // Refresh History listener
    this.$on("refresh-history", () => {
      if (this.tab === "history") {
        this.$forceUpdate();
      }
    });
  },

  methods: {
    handleLoginSuccess() {
      this.isAuthenticated = true;
      localStorage.setItem("isAuthenticated", "true");
    },

    logout() {
      this.isAuthenticated = false;
      localStorage.removeItem("isAuthenticated");
      window.location.reload();
    },

    setTab(newTab) {
      this.tab = newTab;
      localStorage.setItem("activeTab", newTab);
    },

    toggleTheme() {
      this.theme = this.theme === "dark" ? "light" : "dark";
      localStorage.setItem("theme", this.theme);
      document.body.classList.toggle("light", this.theme === "light");
    },

    openModal(options) {
  this.modal.visible = true;
  this.modal.title = options.title || "Konfirmasi";
  this.modal.message = String(options.message || ""); // PERBAIKAN PENTING
  this.modal.confirmText = options.confirmText || "Ya";
  this.modal.cancelText = options.cancelText || "Batal";
  this.modal.onConfirm = () => {
    if (typeof options.onConfirm === "function") {
      options.onConfirm();
    }
    this.closeModal();
  };
},

    closeModal() {
      this.modal.visible = false;
    },
  },
});
