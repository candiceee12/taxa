module.exports = async (req, res) => {
  res.json({ message: 'API test working!', timestamp: new Date() });
};
