export function CustomMoreVertical() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: "4px",
        alignItems: "center",
        height: "24px",
        width: "24px",
      }}
    >
      <div
        style={{
          width: "4px",
          height: "4px",
          borderRadius: "50%",
          backgroundColor: "gray",
        }}
      ></div>
      <div
        style={{
          width: "4px",
          height: "4px",
          borderRadius: "50%",
          backgroundColor: "black", // middle dot
        }}
      ></div>
      <div
        style={{
          width: "4px",
          height: "4px",
          borderRadius: "50%",
          backgroundColor: "gray",
        }}
      ></div>
    </div>
  );
}
