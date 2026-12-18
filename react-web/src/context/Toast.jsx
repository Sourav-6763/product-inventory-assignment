import { createContext, useContext, useState } from 'react';
const Toast = createContext();
export const useToast = () => useContext(Toast);
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const notify = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3000);
  };
  return <Toast.Provider value={notify}>{children}{toast && <div role="status" className={`toast ${toast.type}`}>{toast.text}</div>}</Toast.Provider>;
}
