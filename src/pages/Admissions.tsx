import { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { UserPlus, Check, XCircle } from 'lucide-react';
import { Student } from '../types';
import { admissionService } from '../services/admissionService';

interface PendingAdmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  course: string;
}

export default function Admissions() {
  const { students, addStudent } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [pendingAdmissions, setPendingAdmissions] = useState<PendingAdmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    course: '',
  });

  useEffect(() => {
    loadPendingAdmissions();
  }, []);

  const loadPendingAdmissions = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await admissionService.getPending();
      setPendingAdmissions(data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load admissions');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string, name: string) => {
    if (!confirm(`Approve admission for ${name}?`)) return;

    try {
      await admissionService.approve(id, 'clerk-user-id');
      await loadPendingAdmissions();
      alert('Approved!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleReject = async (id: string, name: string) => {
    const reason = prompt(`Reject ${name}?`);
    if (!reason) return;

    try {
      await admissionService.reject(id, 'clerk-user-id', reason);
      await loadPendingAdmissions();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // 🔥 UPDATED SUBMIT (SAVES TO DATABASE)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await admissionService.create({
        student_name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone,
        course: formData.course,
        status: 'pending',
      });

      alert('✅ Admission saved to database');

      setShowForm(false);

      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        course: '',
      });

      // 🔥 refresh list
      loadPendingAdmissions();

    } catch (err: any) {
      console.error('ERROR 👉', err);
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Admissions</h1>

        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <UserPlus size={18} />
          <span>New Admission</span>
        </button>
      </div>

      {/* FORM */}
      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Add Student</h3>

          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">

            <input
              placeholder="First Name"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              className="border p-2 rounded"
              required
            />

            <input
              placeholder="Last Name"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              className="border p-2 rounded"
              required
            />

            <input
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="border p-2 rounded"
            />

            <input
              placeholder="Phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="border p-2 rounded"
            />

            <input
              placeholder="Course"
              value={formData.course}
              onChange={(e) => setFormData({ ...formData, course: e.target.value })}
              className="border p-2 rounded col-span-2"
            />

            <div className="col-span-2 flex gap-2">
              <button type="submit" className="btn btn-primary">
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn"
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      {/* PENDING */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Pending Admissions</h3>

        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : pendingAdmissions.length === 0 ? (
          <p>No pending admissions</p>
        ) : (
          <table className="w-full">
            <tbody>
              {pendingAdmissions.map((admission) => (
                <tr key={admission.id}>
                  <td>{admission.name || 'No Name'}</td>
                  <td>{admission.course}</td>
                  <td className="flex gap-2">
                    <button onClick={() => handleApprove(admission.id, admission.name)}>
                      <Check size={16} />
                    </button>
                    <button onClick={() => handleReject(admission.id, admission.name)}>
                      <XCircle size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* STUDENTS */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Recent Students</h3>

        <table className="w-full">
          <tbody>
            {students.map((student) => (
              <tr key={student.studentId}>
                <td>
                  {student.firstName
                    ? `${student.firstName} ${student.lastName}`
                    : student.name}
                </td>
                <td>{student.course}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}