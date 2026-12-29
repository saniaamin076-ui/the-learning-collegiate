import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';

export default function AdminAuditLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api
            .get('/admin/audit-logs')
            .then((res) => setLogs(res.logs || []))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-sm text-[#667085]">Loading audit trail...</div>;

    return (
        <div className="space-y-6 max-w-6xl">
            <h1 className="text-2xl font-bold text-[#142B4A]">Administrative Audit Log</h1>

            <div className="overflow-x-auto rounded-2xl border border-[#E4EAF1] bg-white shadow-sm">
                <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E4EAF1] bg-[#F7F9FC] uppercase text-[#667085]">
                        <tr>
                            <th className="px-4 py-3">Timestamp</th>
                            <th className="px-4 py-3">Actor</th>
                            <th className="px-4 py-3">Action</th>
                            <th className="px-4 py-3">Target</th>
                            <th className="px-4 py-3">Details</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4EAF1]">
                        {logs.map((l) => (
                            <tr key={l._id}>
                                <td className="px-4 py-3 text-[#667085]">
                                    {new Date(l.createdAt).toLocaleString()}
                                </td>
                                <td className="px-4 py-3 font-semibold text-[#142B4A]">
                                    {l.actorName} ({l.actorRole})
                                </td>
                                <td className="px-4 py-3 font-mono text-[#2463A6]">{l.action}</td>
                                <td className="px-4 py-3">{l.targetType}</td>
                                <td className="px-4 py-3 font-mono text-[11px] text-[#667085]">
                                    {JSON.stringify(l.details || {})}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

