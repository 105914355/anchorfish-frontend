import AuthDialog from "../components/AuthDialog.jsx";

function LoginPage({ onLogIn }) {
  return <AuthDialog mode="login" onLogIn={onLogIn} />;
}

export default LoginPage;
