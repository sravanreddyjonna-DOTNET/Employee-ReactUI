import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, X, Loader2, LogOut, CheckCircle2, DollarSign, Lock } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api/employees';

const FALLBACK_DATA = [
  { id: 1, name: 'Sravan Kumar', salary: 65000, dept: 'IT', email: 'sravan@company.com', phone: '+91 9876543210', joinDate: '2021-03-15' },
  { id: 2, name: 'Anita Sharma', salary: 58000, dept: 'HR', email: 'anita@company.com', phone: '+91 9876543211', joinDate: '2020-07-01' },
  { id: 3, name: 'Rohit Verma', salary: 72000, dept: 'Finance', email: 'rohit@company.com', phone: '+91 9876543212', joinDate: '2019-11-20' },
];

export default function EmployeeGrid() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', salary: '', dept: '', email: '', phone: '' });
  const [successData, setSuccessData] = useState(null);

  const currentUser = localStorage.getItem('authUser') || 'admin';

  const loadEmployees = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(API_BASE_URL);
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();
      setEmployees(data);
    } catch {
      setError('Could not reach the API — showing sample data instead.');
      setEmployees(FALLBACK_DATA);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const addEmployee = async () => {
    if (!form.name || !form.salary || !form.dept) return;
    setSaving(true);
    const payload = {
      name: form.name,
      salary: Number(form.salary),
      dept: form.dept,
      email: form.email,
      phone: form.phone,
    };
    try {
      const res = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const created = await res.json();
      setEmployees(prev => [...prev, created]);
      setSuccessData({
        salary: created.salary ?? payload.salary,
        secretMessage: created.secretMessage ?? null,
        name: created.name ?? payload.name,
      });
    } catch {
      setEmployees(prev => [...prev, { id: Date.now(), ...payload }]);
    } finally {
      setSaving(false);
      setShowModal(false);
      setForm({ name: '', salary: '', dept: '', email: '', phone: '' });
    }
  };

  const deleteEmployee = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await fetch(`${API_BASE_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
    } catch {
      // remove from UI regardless
    } finally {
      setEmployees(prev => prev.filter(emp => emp.id !== id));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth');
    localStorage.removeItem('authUser');
    navigate('/login');
  };

  const handleRowClick = (emp) => {
    navigate(`/employees/${emp.id}`, { state: { employee: emp } });
  };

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

      <div className="max-w-5xl mx-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">Employees</h2>
            <p className="text-sm text-slate-500 mt-0.5">Click on an employee name to view details</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            <Plus size={16} /> Add Employee
          </button>
        </div>

        {error && (
          <div className="mb-4 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-600 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Department</th>
                <th className="px-4 py-3 font-medium">Salary</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                    <Loader2 className="inline animate-spin mr-2" size={16} /> Loading...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                    No employees yet. Click "Add Employee" to get started.
                  </td>
                </tr>
              ) : (
                employees.map(emp => (
                  <tr
                    key={emp.id}
                    onClick={() => handleRowClick(emp)}
                    className="border-t border-slate-100 hover:bg-blue-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 text-slate-400 text-xs">{emp.id}</td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-blue-600 hover:underline">{emp.name}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                        {emp.dept}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      ₹{Number(emp.salary).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={e => deleteEmployee(e, emp.id)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                        title="Delete employee"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-800">Add Employee</h2>
              <button
                onClick={() => { setShowModal(false); setForm({ name: '', salary: '', dept: '', email: '', phone: '' }); }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. John Doe"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Department <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.dept}
                    onChange={e => setForm({ ...form, dept: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g. IT"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Salary <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={form.salary}
                    onChange={e => setForm({ ...form, salary: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g. 50000"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. john@company.com"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. +91 9876543210"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => { setShowModal(false); setForm({ name: '', salary: '', dept: '', email: '', phone: '' }); }}
                className="px-4 py-2 text-sm rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addEmployee}
                disabled={saving || !form.name || !form.salary || !form.dept}
                className="px-4 py-2 text-sm rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : 'Add Employee'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Success popup after API insert */}
      {successData && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-green-100 mx-auto mb-3">
              <CheckCircle2 size={24} className="text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-1">Employee Added!</h3>
            <p className="text-sm text-slate-500 mb-5">
              <span className="font-medium text-slate-700">{successData.name}</span> was registered successfully.
            </p>

            <div className="space-y-3 text-left mb-6">
              <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-lg px-4 py-3">
                <DollarSign size={18} className="text-green-600 flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Salary</p>
                  <p className="text-sm font-semibold text-slate-800">
                    ₹{Number(successData.salary).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {successData.secretMessage && (
                <div className="flex items-center gap-3 bg-purple-50 border border-purple-100 rounded-lg px-4 py-3">
                  <Lock size={18} className="text-purple-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Secret Message</p>
                    <p className="text-sm font-semibold text-slate-800">{successData.secretMessage}</p>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setSuccessData(null)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 rounded-lg transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
