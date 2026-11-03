import AuthDialog from "../components/AuthDialog.jsx";

function SignupPage({ onLogIn }) {
  return <AuthDialog mode="signup" onLogIn={onLogIn} />;
}

export default SignupPage;
