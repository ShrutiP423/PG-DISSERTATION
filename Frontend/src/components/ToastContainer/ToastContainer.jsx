import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; // Don't forget to import the CSS

const App = () => {
  const showNotification = () => {
    toast.success("This is a success notification!");
  };

  return (
    <div>
      <button onClick={showNotification}>Show Notification</button>
      {/* ToastContainer renders notifications */}
      <ToastContainer />
    </div>
  );
};

export default App;
