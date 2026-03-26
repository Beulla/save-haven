import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'child',
    gradeLevel: '',
    age: '',
    school: '',
  });
  const [error, setError] = useState('');
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const { name, email, password, role, gradeLevel, age, school } = formData;
    const registerData = { name, email, password, role };
    
    if (role === 'child') {
      registerData.childProfile = {
        gradeLevel: gradeLevel || undefined,
        age: age ? parseInt(age) : undefined,
        school: school || undefined,
      };
    }

    const result = await register(registerData);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="auth-form">
      <h2>Create Account</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength="6"
          />
        </div>
        <div className="form-group">
          <label>I am a</label>
          <select name="role" value={formData.role} onChange={handleChange} required>
            <option value="child">Child/Student</option>
            <option value="educator">Educator</option>
            <option value="social_worker">Social Worker</option>
            <option value="guardian">Guardian</option>
            <option value="admin">Administrator</option>
          </select>
        </div>
        {formData.role === 'child' && (
          <>
            <div className="form-group">
              <label>Grade Level</label>
              <input
                type="text"
                name="gradeLevel"
                value={formData.gradeLevel}
                onChange={handleChange}
                placeholder="e.g., Grade 5"
              />
            </div>
            <div className="form-group">
              <label>Age</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                min="5"
                max="18"
              />
            </div>
            <div className="form-group">
              <label>School</label>
              <input
                type="text"
                name="school"
                value={formData.school}
                onChange={handleChange}
              />
            </div>
          </>
        )}
        {error && <div className="error-message">{error}</div>}
        <button type="submit" className="btn-primary">Create Account</button>
      </form>
    </div>
  );
};

export default Register;
