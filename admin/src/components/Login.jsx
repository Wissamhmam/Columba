import React, { useState } from "react";
import axios from "axios";
import { backendUrl } from "../constants";
import { toast } from "react-toastify";

const Login = ({ setToken }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const response = await axios.post(backendUrl + "/api/user/admin", { email, password });
      if (response.data.success) {
        setToken(response.data.token);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center w-full px-4">
      <div className="bg-white shadow-md rounded-lg px-6 sm:px-8 py-6 max-w-md w-full">
        <h1 className="text-2xl font-bold mb-4">Panneau d&apos;administration</h1>

        <form onSubmit={onSubmitHandler}>
          <div className="mb-3 w-full sm:min-w-72">
            <label htmlFor="admin-email" className="block text-sm font-medium text-gray-700 mb-2">
              Adresse e-mail
            </label>
            <input
              id="admin-email"
              type="email"
              placeholder="votre@email.com"
              className="rounded-md w-full px-3 py-2 border border-gray-300 outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3 w-full sm:min-w-72">
            <label htmlFor="admin-password" className="block text-sm font-medium text-gray-700 mb-2">
              Mot de passe
            </label>
            <input
              id="admin-password"
              type="password"
              placeholder="Entrez votre mot de passe"
              className="rounded-md w-full px-3 py-2 border border-gray-300 outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full py-2 px-4 rounded-md text-white bg-black hover:bg-gray-800 disabled:opacity-60 transition-colors"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
