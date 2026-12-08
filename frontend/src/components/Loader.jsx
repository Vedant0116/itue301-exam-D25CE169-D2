// A simple spinning circle with a message. Used while something is loading.
function Loader({ text = "Loading..." }) {
  return (
    <div className="loader">
      <div className="spinner"></div>
      <p>{text}</p>
    </div>
  );
}

export default Loader;
