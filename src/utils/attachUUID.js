import { v4 as uuidv4 } from 'uuid';

export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export const attachUUID = asyncHandler(async (req, res, next) => {
  const uuid = uuidv4();
  res.locals.uuid = uuid;
  next();
});