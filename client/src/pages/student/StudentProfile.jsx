import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function StudentProfile() {
    const { refreshSession } = useAuth();
    const [data, setData] = useState(null);
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [saved, setSaved] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/student/profile').then((res) => {
            setData(res);
            setFullName(res.user?.fullName || '');
            setPhone(res.user?.phone || '');
        });
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaved('');
        setError('');
        try {
            const res = await api.patch('/student/profile', { fullName, phone });
            setSaved(res.message);
            await refreshSession();
        } catch (err) {
            setError(err.message);
        }
    };

    if (!data) return <div className="text-sm text-[#667085]">Loading profile...</div>;

    return (
        <div className="space-y-6 max-w-3xl">
            <h1 className="text-2xl font-bold text-[#142B4A]">My Student Profile</h1>

            <div className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 text-sm">
                    <div>
                        <span className="text-xs text-[#667085]">Student Code</span>
                        <p className="font-mono font-bold text-[#142B4A]">
                            {data.profile?.studentCode || 'Pending'}
                        </p>
                    </div>
                    <div>
                        <span className="text-xs text-[#667085]">Email Address</span>
                        <p className="font-medium text-[#172334]">{data.user?.email}</p>
                    </div>
                    <div>
                        <span className="text-xs text-[#667085]">Guardian Name</span>
                        <p className="font-medium text-[#172334]">
                            {data.profile?.guardianName || 'Not specified'}
                        </p>
                    </div>
                    <div>
                        <span className="text-xs text-[#667085]">Admission Date</span>
                        <p className="font-medium text-[#172334]">
                            {data.profile?.admissionDate
                                ? new Date(data.profile.admissionDate).toLocaleDateString()
                                : '—'}
                        </p>
                    </div>
                </div>
            </div>

            <form
                onSubmit={handleSave}
                className="rounded-2xl border border-[#E4EAF1] bg-white p-6 shadow-sm space-y-4"
            >
                <h2 className="text-base font-bold text-[#142B4A]">Update Contact Information</h2>
                {saved && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-[#21845A]">
                        <CheckCircle2 className="h-4 w-4" />
                        {saved}
                    </div>
                )}
                {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                        {error}
                    </div>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="block text-sm font-medium text-[#172334]">Full Name</label>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#E4EAF1] px-3.5 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[#172334]">Phone Number</label>
                        <input
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#E4EAF1] px-3.5 py-2 text-sm"
                        />
                    </div>
                </div>
                <button
                    type="submit"
                    className="rounded-xl bg-[#142B4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2463A6]"
                >
                    Save Changes
                </button>
            </form>
        </div>
    );
}

