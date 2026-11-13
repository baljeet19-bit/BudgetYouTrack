export default function FieldError({ id, message }) {
  return message ? <p id={id} className="mt-2 text-sm text-danger" role="alert">{message}</p> : null;
}
