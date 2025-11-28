import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // TODO: perform logout API call / clear auth tokens
    // For now just redirect to login or home
    navigate("/", { replace: true });
  }, [navigate]);

  return (
    <main className="p-4">
      <h1 className="text-2xl font-semibold">Đang đăng xuất…</h1>
    </main>
  );
};

export default Logout;
