import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const { data } = await api.get(`/auth/verify-email/${token}`);
        setStatus('success');
        setMessage(data.message);
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed.');
      }
    };
    verify();
  }, [token]);

  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 col-lg-5">
          <div className="card shadow-sm mt-5">
            <div className="card-body p-4 text-center">
              {status === 'loading' && (
                <>
                  <div className="spinner-border text-primary mb-3" role="status" />
                  <p>Verifying your email...</p>
                </>
              )}
              {status === 'success' && (
                <>
                  <div className="fs-1 mb-2">✅</div>
                  <h4 className="fw-bold">Email Verified!</h4>
                  <p className="text-muted">{message}</p>
                  <Link to="/login" className="btn btn-primary mt-2">
                    Go to Login
                  </Link>
                </>
              )}
              {status === 'error' && (
                <>
                  <div className="fs-1 mb-2">❌</div>
                  <h4 className="fw-bold">Verification Failed</h4>
                  <p className="text-muted">{message}</p>
                  <Link to="/login" className="btn btn-outline-primary mt-2">
                    Back to Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
