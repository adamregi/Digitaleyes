import { getApp } from './_app.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req, res) {
  return getApp()(req, res);
}
