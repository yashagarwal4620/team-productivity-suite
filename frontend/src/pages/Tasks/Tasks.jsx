import { useEffect, useState } from 'react';
import Layout  from '../../components/common/Layout';
import Loader  from '../../components/common/Loader';
import Badge   from '../../components/common/Badge';
import Modal   from '../../components/common/Modal';
import { getTasksAPI, updateTaskAPI, deleteTaskAPI, getCommentsAPI, addCommentAPI, createTaskAPI } from '../../api/tasks';
import { getEmployeesAPI } from '../../api/users';
import { useAuth } from '../../context/AuthContext';
import { formatDate, getStatusColor, getPriorityColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const STATUSES  = ['Todo','In Progress','Review','Completed'];
const PRIORITIES = ['Low','Medium','High','Critical'];

export default function Tasks() {
  const { userInfo }    = useAuth();
  const [tasks,     setTasks]     = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState('');
  const [selected,  setSelected]  = useState(null);
  const [comments,  setComments]  = useState([]);
  const [newComment,setNewComment]= useState('');
  const [showCreate,setShowCreate]= useState(false);
  const [form,      setForm]      = useState({ title:'', description:'', assignedTo:'', priority:'Medium', deadline:'' });

  const canManage = ['Admin','TeamLead','HR'].includes(userInfo?.role);

  const loadTasks = async () => {
    try {
      const q = filter ? `?status=${filter}` : '';
      const { data } = await getTasksAPI(q);
      setTasks(data);
    } catch { toast.error('Failed to load tasks'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    loadTasks();
    if (canManage) getEmployeesAPI().then(r => setEmployees(r.data)).catch(() => {});
  }, [filter]);

  const openTask = async (task) => {
    setSelected(task);
    const { data } = await getCommentsAPI(task._id);
    setComments(data);
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await updateTaskAPI(taskId, { status });
      toast.success('Status updated');
      loadTasks();
      setSelected(prev => prev ? { ...prev, status } : null);
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTaskAPI(id);
      toast.success('Task deleted');
      setSelected(null);
      loadTasks();
    } catch { toast.error('Failed to delete'); }
  };

  const handleComment = async () => {
    if (!newComment.trim()) return;
    try {
      const { data } = await addCommentAPI(selected._id, { comment: newComment });
      setComments(prev => [...prev, data]);
      setNewComment('');
    } catch { toast.error('Failed to add comment'); }
  };

  const handleCreate = async () => {
    if (!form.title || !form.assignedTo) return toast.error('Title and assignee are required');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      await createTaskAPI(fd);
      toast.success('Task created!');
      setShowCreate(false);
      setForm({ title:'', description:'', assignedTo:'', priority:'Medium', deadline:'' });
      loadTasks();
    } catch { toast.error('Failed to create task'); }
  };

  if (loading) return <Layout title="Tasks"><Loader /></Layout>;

  return (
    <Layout title="Tasks">
      {/* Toolbar */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem', flexWrap:'wrap', gap:'0.75rem' }}>
        <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
          {['','Todo','In Progress','Review','Completed'].map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{
              padding:'6px 14px', borderRadius:20, fontSize:13, fontWeight:600,
              background: filter === s ? 'var(--primary)' : 'var(--border)',
              color: filter === s ? '#fff' : 'var(--text-secondary)',
            }}>
              {s || 'All'}
            </button>
          ))}
        </div>
        {canManage && (
          <button onClick={() => setShowCreate(true)} style={btnPrimary}>
            + New Task
          </button>
        )}
      </div>

      {/* Task Cards */}
      {tasks.length === 0 ? (
        <div style={{ ...cardStyle, textAlign:'center', padding:'3rem', color:'var(--text-secondary)' }}>
          No tasks found. {canManage && 'Create one to get started!'}
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:'1rem' }}>
          {tasks.map(task => (
            <div key={task._id} onClick={() => openTask(task)} style={{ ...cardStyle, cursor:'pointer', transition:'box-shadow 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,0.1)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow='none'}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.5rem' }}>
                <Badge label={task.priority} color={getPriorityColor(task.priority)} />
                <Badge label={task.status}   color={getStatusColor(task.status)} />
              </div>
              <h3 style={{ fontSize:15, fontWeight:700, marginBottom:'0.4rem' }}>{task.title}</h3>
              <p style={{ fontSize:13, color:'var(--text-secondary)', marginBottom:'0.75rem', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                {task.description || 'No description'}
              </p>
              <div style={{ fontSize:12, color:'var(--text-secondary)', display:'flex', justifyContent:'space-between' }}>
                <span>👤 {task.assignedTo?.name}</span>
                <span>📅 {formatDate(task.deadline)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Task Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.title || ''} width={600}>
        {selected && (
          <div>
            <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1rem', flexWrap:'wrap' }}>
              <Badge label={selected.priority} color={getPriorityColor(selected.priority)} />
              <Badge label={selected.status}   color={getStatusColor(selected.status)} />
            </div>
            <p style={{ color:'var(--text-secondary)', fontSize:14, marginBottom:'1rem' }}>
              {selected.description || 'No description provided.'}
            </p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem', marginBottom:'1rem' }}>
              <InfoRow label="Assigned To"  value={selected.assignedTo?.name} />
              <InfoRow label="Assigned By"  value={selected.assignedBy?.name} />
              <InfoRow label="Deadline"     value={formatDate(selected.deadline)} />
              <InfoRow label="Hours Spent"  value={`${selected.hoursSpent}h`} />
            </div>

            {/* Status Update */}
            <div style={{ marginBottom:'1rem' }}>
              <label style={{ fontSize:13, fontWeight:600, display:'block', marginBottom:6 }}>Update Status</label>
              <select value={selected.status}
                onChange={e => handleStatusChange(selected._id, e.target.value)}
                style={{ padding:'0.5rem 1rem', borderRadius:8, border:'1px solid var(--border)', fontSize:13, background:'var(--bg)' }}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>

            {/* Comments */}
            <div style={{ borderTop:'1px solid var(--border)', paddingTop:'1rem' }}>
              <h4 style={{ fontSize:14, fontWeight:700, marginBottom:'0.75rem' }}>
                Comments ({comments.length})
              </h4>
              <div style={{ maxHeight:160, overflowY:'auto', marginBottom:'0.75rem' }}>
                {comments.map(c => (
                  <div key={c._id} style={{ marginBottom:'0.5rem', padding:'0.5rem 0.75rem', background:'var(--bg)', borderRadius:8 }}>
                    <span style={{ fontWeight:700, fontSize:13 }}>{c.user?.name}: </span>
                    <span style={{ fontSize:13, color:'var(--text-secondary)' }}>{c.comment}</span>
                  </div>
                ))}
                {comments.length === 0 && <p style={{ fontSize:13, color:'var(--text-secondary)' }}>No comments yet.</p>}
              </div>
              <div style={{ display:'flex', gap:'0.5rem' }}>
                <input value={newComment} onChange={e => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  onKeyDown={e => e.key === 'Enter' && handleComment()}
                  style={{ flex:1, padding:'0.5rem 0.75rem', border:'1px solid var(--border)', borderRadius:8, fontSize:13, background:'var(--bg)' }} />
                <button onClick={handleComment} style={{ ...btnPrimary, padding:'0.5rem 1rem' }}>Send</button>
              </div>
            </div>

            {canManage && (
              <button onClick={() => handleDelete(selected._id)}
                style={{ marginTop:'1rem', padding:'0.5rem 1rem', borderRadius:8, background:'#ef444420', color:'#ef4444', fontWeight:600, fontSize:13 }}>
                🗑 Delete Task
              </button>
            )}
          </div>
        )}
      </Modal>

      {/* Create Task Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Task">
        <div>
          {[
            { label:'Task Title', key:'title', placeholder:'Fix login bug' },
            { label:'Description', key:'description', placeholder:'Task details...' },
          ].map(f => (
            <div key={f.key} style={{ marginBottom:'1rem' }}>
              <label style={labelStyle}>{f.label}</label>
              <input value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder} style={inputStyle} />
            </div>
          ))}
          <div style={{ marginBottom:'1rem' }}>
            <label style={labelStyle}>Assign To</label>
            <select value={form.assignedTo} onChange={e => setForm(p => ({ ...p, assignedTo: e.target.value }))} style={inputStyle}>
              <option value="">Select employee...</option>
              {employees.map(e => <option key={e._id} value={e._id}>{e.name} — {e.department}</option>)}
            </select>
          </div>
          <div style={{ display:'flex', gap:'1rem', marginBottom:'1rem' }}>
            <div style={{ flex:1 }}>
              <label style={labelStyle}>Priority</label>
              <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))} style={inputStyle}>
                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div style={{ flex:1 }}>
              <label style={labelStyle}>Deadline</label>
              <input type="date" value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} style={inputStyle} />
            </div>
          </div>
          <button onClick={handleCreate} style={{ ...btnPrimary, width:'100%', padding:'0.75rem' }}>
            Create Task
          </button>
        </div>
      </Modal>
    </Layout>
  );
}

const InfoRow = ({ label, value }) => (
  <div style={{ background:'var(--bg)', borderRadius:8, padding:'0.5rem 0.75rem' }}>
    <p style={{ fontSize:11, color:'var(--text-secondary)' }}>{label}</p>
    <p style={{ fontSize:14, fontWeight:600 }}>{value || '—'}</p>
  </div>
);

const cardStyle  = { background:'var(--surface)', borderRadius:12, padding:'1.25rem', border:'1px solid var(--border)' };
const btnPrimary = { padding:'0.6rem 1.25rem', background:'var(--primary)', color:'#fff', borderRadius:8, fontWeight:700, fontSize:14, cursor:'pointer' };
const labelStyle = { fontSize:13, fontWeight:600, display:'block', marginBottom:6 };
const inputStyle = { width:'100%', padding:'0.6rem 0.9rem', border:'1px solid var(--border)', borderRadius:8, fontSize:13, background:'var(--bg)', color:'var(--text-primary)', boxSizing:'border-box' };