import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Building2, DollarSign, Calendar, User, LogOut } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api/employees';

export default function EmployeeDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(location.state?.employee || null);
  const [loading, setLoading] = useState(!location.state?.employee);

  const currentUser = localStorage.getItem('authUser') || 'admin';

  useEffect(() => {
    if (!employee) {
      fetchEmployee();
    }
  }, [id]);

  const fetchEmployee = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/${id}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setEmployee(data);
    } catch {
      // try fetching all and find by id
      try {
        const res = await fetch(API_BASE_URL);
        if (res.ok) {
          const all = await res.json();
          const found = all.find(e => String(e.id) === String(id));
          if (found) setEmployee(found);
        }
      } catch {
        // leave as null
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth');
    localStorage.removeItem('authUser');
    navigate('/login');
  };

  const initials = employee?.name
    ? employee.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const departmentColors = {
    IT: 'bg-blue-100 text-blue-700',
    HR: 'bg-purple-100 text-purple-700',
    Finance: 'bg-green-100 text-green-700',
    Marketing: 'bg-orange-100 text-orange-700',
    Sales: 'bg-pink-100 text-pink-700',
  };
  const deptColor = departmentColors[employee?.dept] || 'bg-slate-100 text-slate-700';

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Top nav */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-800">Employee Portal</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-500">
            Welcome, <span className="font-medium text-slate-700">{currentUser}</span>
          </span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600 transition-colors"
          >
            <LogOut size={15} /> Logout
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto p-6">
        {/* Back button */}
        <button
          onClick={() => navigate('/employees')}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6"
        >
          <ArrowLeft size={16} /> Back to Employees
        </button>

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
            <div className="inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-sm">Loading employee details...</p>
          </div>
        ) : !employee ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <User size={40} className="mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500 text-sm">Employee not found.</p>
            <button
              onClick={() => navigate('/employees')}
              className="mt-3 text-blue-600 text-sm hover:underline"
            >
              Go back
            </button>
          </div>
        ) : (
          <>
            {/* Profile card */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 mb-4">
              <div className="flex items-start gap-5">
                {/* Avatar */}
                <div className="flex-shrink-0 w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-bold">
                  {initials}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-slate-800">{employee.name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${deptColor}`}>
                      {employee.dept}
                    </span>
                    <span className="text-xs text-slate-400">ID #{employee.id}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DetailCard
                icon={<DollarSign size={18} className="text-green-600" />}
                label="Salary"
                value={`₹${Number(employee.salary).toLocaleString('en-IN')}`}
                bg="bg-green-50"
              />
              <DetailCard
                icon={<Building2 size={18} className="text-blue-600" />}
                label="Department"
                value={employee.dept}
                bg="bg-blue-50"
              />
              {employee.email && (
                <DetailCard
                  icon={<Mail size={18} className="text-purple-600" />}
                  label="Email"
                  value={employee.email}
                  bg="bg-purple-50"
                />
              )}
              {employee.phone && (
                <DetailCard
                  icon={<Phone size={18} className="text-orange-600" />}
                  label="Phone"
                  value={employee.phone}
                  bg="bg-orange-50"
                />
              )}
              {employee.joinDate && (
                <DetailCard
                  icon={<Calendar size={18} className="text-slate-600" />}
                  label="Join Date"
                  value={new Date(employee.joinDate).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'long', year: 'numeric'
                  })}
                  bg="bg-slate-50"
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function DetailCard({ icon, label, value, bg }) {
  return (
    <div className={`${bg} rounded-xl border border-slate-100 p-4 flex items-center gap-4`}>
      <div className="flex-shrink-0">{icon}</div>
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
        <p className="text-sm font-semibold text-slate-800 mt-0.5">{value}</p>
      </div>
    </div>
  );
}
