
import { useEffect, useState } from "react";
import "./App.css";

const menu = [
  { name: "Dashboard", icon: "▦" },
  { name: "Members", icon: "♙" },
  { name: "Groups", icon: "♧" },
  { name: "Contributions", icon: "◇" },
  { name: "Reports & Analytics", icon: "▥" },
  { name: "Staff Management", icon: "♜" },
  { name: "Audit Logs", icon: "◷" },
  { name: "Settings", icon: "⚙" },
];

const emptyForm = {
  fullName: "",
  amharicName: "",
  gender: "",
  dateOfBirth: "",
  phone: "",
  kebele: "",
  address: "",
  isGroupMember: true,
  isIndividualMember: false,
  groupName: "Meklit 1",
  photo: "",
};

// Keeps older saved member records compatible with the new two-category system.
function normalizeMember(member) {
  return {
    ...member,
    isGroupMember:
      typeof member.isGroupMember === "boolean"
        ? member.isGroupMember
        : member.membershipType === "Group",
    isIndividualMember:
      typeof member.isIndividualMember === "boolean"
        ? member.isIndividualMember
        : member.membershipType === "Individual",
    groupName: member.groupName || "Meklit 1",
  };
}

function App() {
  const [active, setActive] = useState("Dashboard");

  const [members, setMembers] = useState(() => {
    try {
      const savedMembers = JSON.parse(localStorage.getItem("meklit_members")) || [];
      return savedMembers.map(normalizeMember);
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem("meklit_members", JSON.stringify(members));
  }, [members]);

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Photo must be smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setForm((previous) => ({
        ...previous,
        photo: reader.result,
      }));
    };

    reader.readAsDataURL(file);
  };

  const openRegistration = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setShowForm(true);
  };

  const editMember = (member) => {
    const normalized = normalizeMember(member);
    setForm({
      ...emptyForm,
      ...normalized,
    });
    setEditingId(member.id);
    setMessage("");
    setShowForm(true);
  };

  const saveMember = (e) => {
    e.preventDefault();

    if (!form.isGroupMember && !form.isIndividualMember) {
      setMessage("Please select at least one membership category.");
      return;
    }

    if (form.isGroupMember && !form.groupName) {
      setMessage("Please select a Meklit group.");
      return;
    }

    const memberData = {
      ...form,
      // Retain a legacy label for compatibility with any older screens/data.
      membershipType:
        form.isGroupMember && form.isIndividualMember
          ? "Both"
          : form.isGroupMember
            ? "Group"
            : "Individual",
    };

    if (editingId) {
      setMembers((previous) =>
        previous.map((member) =>
          member.id === editingId
            ? { ...member, ...memberData }
            : member
        )
      );

      setMessage("Member information updated successfully.");
    } else {
      const newMember = {
        ...memberData,
        id: crypto.randomUUID(),
        memberNumber: `YM-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
        registeredAt: new Date().toISOString(),
      };

      setMembers((previous) => [newMember, ...previous]);
      setMessage("Member registered successfully.");
    }

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteMember = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this member?"
    );

    if (!confirmed) return;

    setMembers((previous) =>
      previous.filter((member) => member.id !== id)
    );
  };

  const filteredMembers = members.filter((member) => {
    const searchText = search.toLowerCase();

    return (
      (member.fullName || "").toLowerCase().includes(searchText) ||
      (member.amharicName || "").toLowerCase().includes(searchText) ||
      (member.phone || "").toLowerCase().includes(searchText) ||
      (member.memberNumber || "").toLowerCase().includes(searchText)
    );
  });

  const groupCount = members.filter(
    (member) => normalizeMember(member).isGroupMember
  ).length;

  const individualCount = members.filter(
    (member) => normalizeMember(member).isIndividualMember
  ).length;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">✝</div>
          <div>
            <h2>YOUTH MEKLIT</h2>
            <span>APOSTOLIC CHURCH OF ETHIOPIA</span>
          </div>
        </div>

        <div className="menu-label">WORKSPACE</div>

        <nav>
          {menu.map((item) => (
            <button
              key={item.name}
              className={
                active === item.name
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => {
                setActive(item.name);
                setShowForm(false);
                setMessage("");
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <span>System Admin</span>
          </div>
          <span className="online-dot"></span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">
              Youth Meklit Portal / {active}
            </span>
            <h1>{active}</h1>
          </div>

          <div className="top-user">
            <div className="notification">♧</div>
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Super Admin</span>
            </div>
          </div>
        </header>

        {active === "Dashboard" && (
          <div className="content">
            <section className="welcome">
              <div>
                <span className="welcome-tag">
                  APOSTOLIC CHURCH OF ETHIOPIA
                </span>
                <h2>Welcome to Youth Meklit Portal</h2>
                <p>
                  Serving together. Growing together. Giving together.
                </p>
              </div>
              <div className="welcome-cross">✝</div>
            </section>

            <div className="section-heading">
              <div>
                <h2>Dashboard Overview</h2>
                <p>Monitor your church activities and contributions.</p>
              </div>
            </div>

            <section className="stats">
              <Stat icon="♙" label="Total Members" value={members.length} />
              <Stat icon="♧" label="Group Members" value={groupCount} />
              <Stat icon="◇" label="Individual Members" value={individualCount} />
              <Stat icon="♜" label="Active Staff" value="0" />
            </section>

            <section className="dashboard-grid">
              <div className="panel">
                <h3>Recent Activities</h3>
                <p className="muted">Latest updates from your portal</p>

                <div className="empty-state">
                  <span>◷</span>
                  <p>
                    {members.length > 0
                      ? `${members.length} member(s) registered.`
                      : "No activities recorded yet."}
                  </p>
                </div>
              </div>

              <div className="panel">
                <h3>Quick Actions</h3>
                <p className="muted">Frequently used functions</p>

                <div className="quick-actions">
                  <button onClick={() => {
                    setActive("Members");
                    openRegistration();
                  }}>
                    ＋ Register New Member
                  </button>
                  <button onClick={() => setActive("Groups")}>
                    ＋ Create Meklit Group
                  </button>
                  <button onClick={() => setActive("Contributions")}>
                    ＋ Record Contribution
                  </button>
                  <button onClick={() => setActive("Reports & Analytics")}>
                    ▥ View Reports
                  </button>
                </div>
              </div>
            </section>

            <footer className="dashboard-footer">
              <span>✝ Apostolic Church of Ethiopia</span>
              <span>Youth Meklit Service Management Portal</span>
            </footer>
          </div>
        )}

        {active === "Members" && (
          <div className="content">
            <div className="member-heading">
              <div>
                <h2>Member Management</h2>
                <p>Register, organize and manage church members.</p>
              </div>

              <button
                className="primary-button"
                onClick={openRegistration}
              >
                ＋ Register Member
              </button>
            </div>

            {message && (
              <div className="success-message">{message}</div>
            )}

            <section className="member-summary">
              <div className="summary-card">
                <span>Total Members</span>
                <strong>{members.length}</strong>
              </div>
              <div className="summary-card">
                <span>Group Meklit</span>
                <strong>{groupCount}</strong>
              </div>
              <div className="summary-card">
                <span>Individual Meklit</span>
                <strong>{individualCount}</strong>
              </div>
            </section>

            {showForm ? (
              <section className="panel member-form-panel">
                <div className="form-title">
                  <div>
                    <h3>
                      {editingId ? "Edit Member" : "New Member Registration"}
                    </h3>
                    <p className="muted">
                      Enter the member's personal and membership information.
                    </p>
                  </div>
                  <button
                    className="close-button"
                    type="button"
                    onClick={() => setShowForm(false)}
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={saveMember}>
                  <div className="photo-upload">
                    <div className="photo-preview">
                      {form.photo ? (
                        <img src={form.photo} alt="Member preview" />
                      ) : (
                        <span>♙</span>
                      )}
                    </div>

                    <label className="upload-label">
                      Upload Member Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhoto}
                      />
                      <small>JPG or PNG, maximum 2 MB</small>
                    </label>
                  </div>

                  <div className="form-section-title">
                    PERSONAL INFORMATION
                  </div>

                  <div className="form-grid">
                    <label className="field">
                      Full Name (English) *
                      <input
                        name="fullName"
                        value={form.fullName}
                        onChange={updateField}
                        placeholder="Enter full name"
                        required
                      />
                    </label>

                    <label className="field">
                      ሙሉ ስም (በአማርኛ)
                      <input
                        name="amharicName"
                        value={form.amharicName}
                        onChange={updateField}
                        placeholder="ሙሉ ስም ያስገቡ"
                      />
                    </label>

                    <label className="field">
                      Gender
                      <select
                        name="gender"
                        value={form.gender}
                        onChange={updateField}
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </label>

                    <label className="field">
                      Date of Birth
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={form.dateOfBirth}
                        onChange={updateField}
                      />
                    </label>

                    <label className="field">
                      Phone Number *
                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={updateField}
                        placeholder="09XXXXXXXX"
                        required
                      />
                    </label>

                    <label className="field">
                      Kebele
                      <input
                        name="kebele"
                        value={form.kebele}
                        onChange={updateField}
                        placeholder="Enter kebele"
                      />
                    </label>

                    <label className="field full-width">
                      Address
                      <textarea
                        name="address"
                        value={form.address}
                        onChange={updateField}
                        placeholder="Enter member address"
                        rows="3"
                      />
                    </label>
                  </div>

                  <div className="form-section-title">
                    MEMBERSHIP INFORMATION
                  </div>

                  <div className="form-grid">
                    <div className="field full-width">
                      <span>Membership Categories *</span>

                      <label className="membership-option">
                        <input
                          type="checkbox"
                          checked={form.isGroupMember}
                          onChange={(e) =>
                            setForm((previous) => ({
                              ...previous,
                              isGroupMember: e.target.checked,
                            }))
                          }
                        />
                        Group Meklit
                      </label>

                      <label className="membership-option">
                        <input
                          type="checkbox"
                          checked={form.isIndividualMember}
                          onChange={(e) =>
                            setForm((previous) => ({
                              ...previous,
                              isIndividualMember: e.target.checked,
                            }))
                          }
                        />
                        Individual Meklit
                      </label>
                      <small>Select one or both categories. Contributions will be recorded separately.</small>
                    </div>

                    {form.isGroupMember && (
                      <label className="field">
                        Meklit Group *
                        <select
                          name="groupName"
                          value={form.groupName}
                          onChange={updateField}
                          required
                        >
                          <option value="Meklit 1">Meklit 1</option>
                          <option value="Meklit 2">Meklit 2</option>
                          <option value="Meklit 3">Meklit 3</option>
                          <option value="Meklit 4">Meklit 4</option>
                          <option value="Meklit 5">Meklit 5</option>
                        </select>
                      </label>
                    )}
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setShowForm(false)}
                    >
                      Cancel
                    </button>

                    <button type="submit" className="primary-button">
                      {editingId ? "Save Changes" : "Register Member"}
                    </button>
                  </div>
                </form>
              </section>
            ) : (
              <section className="panel directory-panel">
                <div className="directory-heading">
                  <div>
                    <h3>Member Directory</h3>
                    <p className="muted">
                      All registered church members
                    </p>
                  </div>

                  <input
                    className="search-input"
                    type="search"
                    placeholder="Search members..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div className="table-wrapper">
                  <table className="members-table">
                    <thead>
                      <tr>
                        <th>Member</th>
                        <th>Member ID</th>
                        <th>Phone</th>
                        <th>Membership</th>
                        <th>Group</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredMembers.map((member) => (
                        <tr key={member.id}>
                          <td>
                            <div className="member-identity">
                              {member.photo ? (
                                <img src={member.photo} alt="" />
                              ) : (
                                <div className="member-placeholder">
                                  ♙
                                </div>
                              )}
                              <div>
                                <strong>{member.fullName}</strong>
                                <span>{member.amharicName || "—"}</span>
                              </div>
                            </div>
                          </td>

                          <td>{member.memberNumber}</td>
                          <td>{member.phone}</td>

                          <td>
                            <div className="membership-tags">
                              {normalizeMember(member).isGroupMember && (
                                <span className="membership-badge">Group</span>
                              )}
                              {normalizeMember(member).isIndividualMember && (
                                <span className="membership-badge individual-badge">Individual</span>
                              )}
                            </div>
                          </td>

                          <td>
                            {normalizeMember(member).isGroupMember
                              ? member.groupName
                              : "—"}
                          </td>

                          <td>
                            <div className="table-actions">
                              <button
                                type="button"
                                onClick={() => editMember(member)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="delete-action"
                                onClick={() => deleteMember(member.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {filteredMembers.length === 0 && (
                        <tr>
                          <td colSpan="6" className="no-members">
                            {members.length === 0
                              ? "No members registered yet. Click Register Member to begin."
                              : "No members match your search."}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}

        {!["Dashboard", "Members"].includes(active) && (
          <div className="content">
            <div className="panel placeholder">
              <h2>{active}</h2>
              <p>This section will be developed in the next steps.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <p>{label}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

export default App;
