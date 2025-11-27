import { Contract, BrowserProvider } from 'ethers'
import { getContractConfig } from '../contracts/config'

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
    const config = getContractConfig()
    if (!config.address || config.address === "") {
      console.error("Dirección del contrato no configurada. Revisa el archivo .env.local y reinicia el servidor.")
      return null
    }
    if (!config.abi || config.abi.length === 0) {
      console.warn("ABI no configurado en CONTRACT_CONFIG")
      return null
    }
    try {
      const c = new Contract(config.address, config.abi, signerOrProvider || this.provider)
      this.contract = c
      return c
    } catch (e) {
      console.error("getContract error", e)
      return null
    }
  }

  async getAllUsers() {
    if (!this.contract) return []
    const UserRole = ['Producer', 'Factory', 'Retailer', 'Consumer']; // <-- Array reintroducido localmente
    try {
      const users = await this.contract.getAllUsers()
      return users.map((user: any) => ({
        id: user.id,
        userAddress: user.userAddress,
        role: UserRole[Number(user.role)],
        status: UserStatus[Number(user.status)],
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
    const UserRole = ['Producer', 'Factory', 'Retailer', 'Consumer']; // <-- Array reintroducido
    try {
      const user = await this.contract.getUserInfo(address)
      // Check if the user ID is valid (usually > 0)
      if (user && BigInt(user.id.toString()) > 0) {
        const roleNumber = Number(user.role);
        return {
          id: user.id,
          userAddress: user.userAddress,
          role: roleNumber,
          roleName: UserRole[roleNumber], 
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

  async getAdminAddress() {
    if (!this.contract) return null;
    try {
      // Llamamos a la nueva función getAdmin() del contrato
      return await this.contract.getAdmin();
    } catch (e) {
      console.error('getAdminAddress error', e);
      return null;
    }
  }

  async requestUserRole(role: string) {
    if (!this.contract) return null
    try {
      const tx = await this.contract.requestUserRole(role)
      await tx.wait()
      return tx
    } catch (e) {
      console.error('requestUserRole error', e)
      return null
    }
  }

  async createToken(name: string, totalSupply: bigint, features: string, parentId: bigint) {
    if (!this.contract) return null
    try {
      const tx = await this.contract.createToken(name, totalSupply, features, parentId)
      await tx.wait()
      return tx
    } catch (e) {
      console.error('createToken error', e)
      return null
    }
  }

  async getUserTransfers(address: string) {
    if (!this.contract) return []
    try {
      const transferIds = await this.contract.getUserTransfers(address)
      const transfers = await Promise.all(
        transferIds.map(async (id: any) => {
          if (!this.contract) return null
          const transferData = await this.contract.getTransfer(id)
          if (!transferData || !transferData.from) return null // Safety check

          const token = await this.getToken(transferData.tokenId)

          return {
            id: id.toString(),
            from: transferData.from,
            to: transferData.to,
            tokenId: transferData.tokenId.toString(),
            tokenName: token?.name,
            amount: this.toString(transferData.amount),
            status: Number(transferData.status),
          }
        }),
      )
      return transfers.filter(Boolean) // Keep the filter for safety
    } catch (e) {
      console.error('getUserTransfers error', e)
      return []
    }
  }

  async getToken(tokenId: number | string | bigint | any) {
    if (!this.contract) return null
    try {
      // Normalizar tokenId: aceptar number | string | BigInt | BigNumber-like
      if (tokenId == null) {
        console.error('getToken called with null/undefined tokenId')
        return null
      }
      let arg: any = tokenId
      if (typeof tokenId === 'string') {
        // Sólo permitir cadenas numéricas
        if (!/^\\d+$/.test(tokenId)) {
          console.error('getToken invalid string tokenId:', tokenId)
          return null
        }
        // ethers acepta string decimal as BigNumberish
        arg = tokenId
      } else if (typeof tokenId === 'number') {
        if (!Number.isFinite(tokenId) || Number.isNaN(tokenId)) {
          console.error('getToken invalid number tokenId:', tokenId)
          return null
        }
        arg = tokenId
      } else if (typeof tokenId === 'bigint') {
        arg = tokenId
      } else if (tokenId && typeof tokenId.toString === 'function') {
        // Could be a BigNumber-like; use its string representation
        const s = tokenId.toString()
        if (!/^\\d+$/.test(s)) {
          console.error('getToken invalid tokenId object:', tokenId)
          return null
        }
        arg = s
      }

      // Devuelve: id, name, totalSupply, features, parentId, creator, dateCreated
      const tokenData = await this.contract.getToken(arg)
      return {
        id: tokenData[0].toString(),
        name: tokenData[1],
        totalSupply: this.toString(tokenData[2]),
        features: tokenData[3],
        parentId: tokenData[4].toString(),
        creator: tokenData[5],
        dateCreated: tokenData[6].toString(),
      }
    } catch (e) {
      console.error(`getToken (${tokenId}) error`, e)
      return null
    }
  }

  async getTokenBalance(tokenId: number | string | bigint | any, address: string) {
    if (!this.contract) return '0';
    try {
      if (tokenId == null) return '0'
      let arg: any = tokenId
      if (typeof tokenId === 'string') {
        if (!/^\d+$/.test(tokenId)) return '0'
        arg = tokenId
      } else if (typeof tokenId === 'number') {
        if (!Number.isFinite(tokenId) || Number.isNaN(tokenId)) return '0'
        arg = tokenId
      } else if (typeof tokenId === 'bigint') {
        arg = tokenId
      } else if (tokenId && typeof tokenId.toString === 'function') {
        const s = tokenId.toString()
        if (!/^\d+$/.test(s)) return '0'
        arg = s
      }
      const balance = await this.contract.getTokenBalance(arg, address);
      return this.toString(balance);
    } catch (e) {
      console.error(`getTokenBalance (${tokenId}, ${address}) error`, e);
      return '0';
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

  async getUserTokens(address: string) {
    if (!this.contract) return []
    try {
      const tokenIds = await this.contract.getUserTokens(address)
      return tokenIds
    } catch (e) {
      console.error('getUserTokens error', e)
      return []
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
