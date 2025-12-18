// js/components/login-screen.js
Vue.component("login-screen", {
  template: "#tpl-login-screen",
  data() {
    return {
      username: "",
      password: "",
      error: "",
      isLoading: false,
    };
  },

  computed: {
    canSubmit() {
      return this.username.trim() !== "" && this.password.trim() !== "";
    },
  },

  methods: {
    // Enter di username → fokus ke password
    focusPassword() {
      this.$nextTick(() => {
        if (this.$refs.password) {
          this.$refs.password.focus();
        }
      });
    },

    // Enter di password atau klik => Login
    handleLogin() {
      if (!this.canSubmit || this.isLoading) return;

      this.error = "";
      this.isLoading = true;

      setTimeout(() => {
        if (this.username === "Sitta@ut.ac.id" && this.password === "adminsitta") {
          localStorage.setItem("isAuthenticated", "true");
          this.$emit("login-success");
        } else {
          this.error = "Username atau password salah!";
        }
        this.isLoading = false;
      }, 600);
    },
  },
});
