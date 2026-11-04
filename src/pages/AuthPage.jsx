import AuthDialog from "../components/AuthDialog.jsx";

function AuthPage({ page, onLogIn }) {
  return <AuthDialog mode={page === "signup" ? "signup" : "login"} onLogIn={onLogIn} />;
}

export default AuthPage;
