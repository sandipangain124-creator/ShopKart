
import { useAuth } from "../context/AuthContext";

function Account() {
  const { user } = useAuth();

  if (!user) {
    return <h2>Please login to view your account.</h2>;
  }

  return (
    <div className="account-page">
      <h1>My Account</h1>

      <div>
        <h3>Personal Information</h3>
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Role:</strong> {user.role}</p>
      </div>
    </div>
  );
}

export default Account;
