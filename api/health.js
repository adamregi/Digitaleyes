import { getApp } from './_app.js';

export default function handler(req, res) {
  return getApp()(req, res);
}
