export const responseSuccess = (data, message = "OK", statusCode = 200) => {
  return {
    status: "success",
    statusCode: statusCode,
    message: message,
    data: data,
    doc: "swagger",
  };
};

export const responseError = (
  message = "Internal Server Error",
  statusCode = 500,
  stack,
) => {
  return {
    status: "error",
    statusCode: statusCode,
    message: message,
    stack: stack,
  };
};
