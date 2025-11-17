import { Contract, BrowserProvider } from 'ethers'
import { CONTRACT_CONFIG } from '../contracts/config'

const UserRole = ['Producer', 'Factory', 'Retailer', 'Consumer']
const UserStatus = ['Pending', 'Approved', 'Rejected']

export default class Web3Service {
  provider: BrowserProvider | null = null
  contract: Contract | null = null

  constructor(provider?: BrowserProvider) {
    if (provider) this.provider = provider
  }

  setProvider(provider: BrowserProvider) {
    this.provider = provider
  }

  getContract(signerOrProvider?: any) {
    if (!CONTRACT_CONFIG.abi || CONTRACT_CONFIG.abi.length === 0) {
      console.warn('ABI not configured in CONTRACT_CONFIG')
      return null
    }
    try {
      const c = new Contract(CONTRACT_CONFIG.address, CONTRACT_CONFIG.abi, signerOrProvider || this.provider)
      this.contract = c
      return c
    } catch (e) {
      console.error('getContract error', e)
      return null
    }
  }

  async getAllUsers() {
    if (!this.contract) return []
    try {
      const users = await this.contract.getAllUsers()
      return users.map((user: any) => ({
        ...user,
        role: UserRole[user.role],
        status: UserStatus[user.status],
      }))
    } catch (e) {
      console.error('getAllUsers error', e)
      return []
    }
  }

  async changeStatusUser(userAddress: string, status: 0 | 1 | 2) {
    if (!this.contract) return null
    try {
      const tx = await this.contract.changeStatusUser(userAddress, status)
      await tx.wait()
      return tx
    } catch (e) {
      console.error('changeStatusUser error', e)
      return null
    }
  }

  async getUserInfo(address: string) {
    if (!this.contract) return null
    try {
      const user = await this.contract.getUserInfo(address)
      // Check if the user ID is valid (usually > 0)
      if (user && BigInt(user.id.toString()) > 0) {
        return {
          ...user,
          role: UserRole[Number(user.role)],
          status: UserStatus[Number(user.status)],
        }
      }
      return null
    } catch (e) {
      // It's common for this to fail if the user is not registered, so we can handle it gracefully.
      console.log('getUserInfo: User not found or error.')
      return null
    }
  }

  async getUserTransfers() {
    if (!this.contract) return []
    try {
      const transferIds = await this.contract.getUserTransfers()
      const transfers = await Promise.all(
        transferIds.map(async (id: any) => {
          const transfer = await this.contract.getTransfer(id)
          const token = await this.contract.getToken(transfer.tokenId)
          return {
            ...transfer,
            id: Number(id),
            tokenId: Number(transfer.tokenId),
            tokenName: token.name,
            amount: Number(transfer.amount),
          }
        })
      )
      return transfers
    } catch (e) {
      console.error('getUserTransfers error', e)
      return []
    }
  }

  async acceptTransfer(transferId: number) {
    if (!this.contract) return null
    try {
      const tx = await this.contract.acceptTransfer(transferId)
      await tx.wait()
      return tx
    } catch (e) {
      console.error('acceptTransfer error', e)
      return null
    }
  }

  async rejectTransfer(transferId: number) {
    if (!this.contract) return null
    try {
      const tx = await this.contract.rejectTransfer(transferId)
      await tx.wait()
      return tx
    } catch (e) {
      console.error('rejectTransfer error', e)
      return null
    }
  }

  // helper: convert BigInt-like to string
  toString(value: any) {
    if (value == null) return ''
    try {
      if (typeof value === 'bigint') return value.toString()
      if (value._isBigNumber || value.toString) return value.toString()
      return String(value)
    } catch { return String(value) }
  }
}
