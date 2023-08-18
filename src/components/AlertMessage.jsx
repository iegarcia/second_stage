import { Alert } from "react-bootstrap";

const AlertMessage = ({ hide, color, message }) => {
  return (
    <Alert hidden={hide} variant={color}>
      {message}
    </Alert>
  );
};

export default AlertMessage;
