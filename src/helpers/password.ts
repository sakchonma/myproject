import bcrypt from 'bcryptjs'

export const bcryptPassword = async (password) => {
  const salt = await bcrypt.genSalt(10)
  const crypted = await bcrypt.hash(password,salt)
  return crypted
} 

export const checkCompare = (passwordOne,passwordTwo) => {
  return bcrypt.compareSync(passwordOne,passwordTwo)
}