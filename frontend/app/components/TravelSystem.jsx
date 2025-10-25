"use client";
import React, { useState, useEffect } from "react";
import {
  MapPin, Star, Calendar, Users, DollarSign, LogOut,
  Plus, Edit, Trash2
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function TravelSystem() {
  const [currentPage, setCurrentPage] = useState("login");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [attractions, setAttractions] = useState([]);
  const [stats, setStats] = useState(null);
  const [myBookings, setMyBookings] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedAttraction, setSelectedAttraction] = useState(null);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    fullname: "", email: "", password: "",
  });

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setCurrentPage("dashboard");
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginForm),
    });
    const data = await res.json();
    if (res.ok) {
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);
      setCurrentPage("dashboard");
    } else alert(data.message || "Login failed");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(registerForm),
    });
    const data = await res.json();
    if (res.ok) {
      alert("Registered successfully!");
      setCurrentPage("login");
    } else alert(data.message || "Register failed");
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.clear();
    setCurrentPage("login");
  };

  if (currentPage === "login") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-purple-500">
        <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
          <h1 className="text-3xl font-bold text-center mb-6">Travel System</h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              className="w-full border p-3 rounded-lg"
              value={loginForm.email}
              onChange={(e) =>
                setLoginForm({ ...loginForm, email: e.target.value })
              }
              required
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full border p-3 rounded-lg"
              value={loginForm.password}
              onChange={(e) =>
                setLoginForm({ ...loginForm, password: e.target.value })
              }
              required
            />
            <button className="w-full bg-blue-600 text-white py-3 rounded-lg">
              Login
            </button>
          </form>
          <p className="text-center mt-4 text-gray-600">
            No account?{" "}
            <span
              className="text-blue-600 cursor-pointer"
              onClick={() => setCurrentPage("register")}
            >
              Register
            </span>
          </p>
        </div>
      </div>
    );
  }

  if (currentPage === "register") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-500 to-blue-500">
        <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
          <h1 className="text-3xl font-bold text-center mb-6">
            Create Account
          </h1>
          <form onSubmit={handleRegister} className="space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              className="w-full border p-3 rounded-lg"
              value={registerForm.fullname}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, fullname: e.target.value })
              }
              required
            />
            <input
              type="email"
              placeholder="Email"
              className="w-full border p-3 rounded-lg"
              value={registerForm.email}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, email: e.target.value })
              }
              required
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full border p-3 rounded-lg"
              value={registerForm.password}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, password: e.target.value })
              }
              required
            />
            <button className="w-full bg-green-600 text-white py-3 rounded-lg">
              Register
            </button>
          </form>
          <p className="text-center mt-4 text-gray-600">
            Already have account?{" "}
            <span
              className="text-green-600 cursor-pointer"
              onClick={() => setCurrentPage("login")}
            >
              Login
            </span>
          </p>
        </div>
      </div>
    );
  }

  // dashboard demo
  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg"
        >
          <LogOut className="w-5 h-5" /> Logout
        </button>
      </div>
      <p>Welcome, <strong>{user?.fullname}</strong></p>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-6">
        <Stat icon={MapPin} label="Attractions" value={12} color="text-blue-600" />
        <Stat icon={Users} label="Users" value={45} color="text-green-600" />
        <Stat icon={Calendar} label="Bookings" value={30} color="text-purple-600" />
        <Stat icon={DollarSign} label="Revenue" value="$1,200" color="text-orange-600" />
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-md">
      <div className="flex justify-between">
        <div>
          <p className="text-gray-500">{label}</p>
          <p className={`text-3xl font-bold ${color}`}>{value}</p>
        </div>
        <Icon className={`w-10 h-10 opacity-30 ${color}`} />
      </div>
    </div>
  );
}
