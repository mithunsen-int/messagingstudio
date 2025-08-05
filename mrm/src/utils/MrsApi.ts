import axios, { AxiosResponse } from 'axios';
import { BEdge, Design, Flow, Folder, Message, MrsApiUser, User } from './types.tsx';

interface ApiError {
  json: object;
  noConnection?: boolean;
  _id?: string;
}

// interface ApiResponse {
//   json: object;
//   status: number;
// }

export class MrsApi {
  static token = '';
  static user: User | null = null;
  static baseUrl = (() => {
    switch (import.meta.env.MODE) {
      case 'production':
        return 'https://api.messagingstudio.com';
      case 'staging':
        return 'https://api.stg.messagingstudio.com';
      case 'development':
        return 'http://localhost:3000';
      default:
        return 'http://localhost:3000';
    }
  })();

  static headers: any = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/plain, */*',
    'Access-Control-Allow-Origin': '*',
  };

  static client = axios.create({
    baseURL: MrsApi.baseUrl,
    headers: MrsApi.headers,
    withCredentials: true, // Enable sending cookies
  });

  static refreshClient() {
    MrsApi.client = axios.create({
      baseURL: MrsApi.baseUrl,
      headers: MrsApi.headers,
      withCredentials: true, // Enable sending cookies
    });
  }

  static noConnectionError(): ApiError {
    return { json: { server: 'down' }, noConnection: true };
  }

  static checkToInvalidateToken(error: any) {
    console.warn(error.response);
    if (
      error &&
      error.response &&
      error.response.data &&
      (error.response.data.detail == 'Authentication credentials were not provided.' ||
        error.response.data.detail === 'Invalid token.')
    ) {
      MrsApi.setToken('');
      MrsApi.saveToken();
      MrsApi.logout();
      return;
    }
    if (error && error.response && error.response.data && error.response.data.detail) {
      //create an ApiError object and throw it with the detail data
      throw { json: { detail: error.response.data.detail } };
    }
  }

  static setToken(token: string) {
    MrsApi.token = token;

    if (token && token != undefined && token != 'undefined' && token !== '') {
      MrsApi.headers = {
        Authorization: `Token ${MrsApi.token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain, */*',
      };
    } else {
      MrsApi.headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain, */*',
      };
    }
    MrsApi.saveToken();
    MrsApi.refreshClient();
  }

  static saveToken() {
    // Add your token saving implementation here
    localStorage.setItem('token', MrsApi.token);
  }

  static loadToken() {
    // Add your token loading implementation here
    const token = localStorage.getItem('token');
    if (token) {
      MrsApi.setToken(token);
    }
  }

  static discardToken() {
    // Add your token discarding implementation here
    localStorage.removeItem('token');
    MrsApi.setToken('');
  }

  static isAuth() {
    if (MrsApi.token === '' || MrsApi.token === undefined) {
      this.loadToken();
      if (MrsApi.token === '' || MrsApi.token === undefined) {
        //console.log("is not auth")
        return false;
      }
    }
    return true;
  }

  static async signup(
    email: string,
    password1: string,
    first_name: string,
    client_id: string,
  ): Promise<AxiosResponse<any> | ApiError> {
    const authObj = {
      username: email,
      email: email,
      password: password1,
      firstName: first_name,
      clientId: client_id,
    };

    try {
      console.warn('Sending signup request');
      const response = await MrsApi.client.post('/signup', authObj);
      console.log(response);
      console.log('=======');
      if (response.status > 300) {
        throw response;
      }
      return response;
    } catch (error: any) {
      console.warn('error signing up');
      //console.log(error)
      const a: ApiError = { json: error.response.data, noConnection: false };
      console.log(a);
      throw a;
    }
  }

  static async updateAccount(
    id: string,
    name: string,
    email: string,
    phone?: string,
    newsletterBool?: boolean,
    mobileMarketingBool?: boolean,
    profilePicture?: string,
  ): Promise<AxiosResponse<any> | ApiError> {
    try {
      const response = await MrsApi.client.post(`/account/${id}`, {
        name,
        email,
        phone,
        newsletterBool,
        mobileMarketingBool,
        profilePicture,
      });
      return response;
    } catch (error: any) {
      MrsApi.checkToInvalidateToken(error);
      const apiError: ApiError = { json: error.response?.data ?? {}, noConnection: false };
      throw apiError;
    }
  }

  // Update account password
  static async updateAccountPassword(
    id: string,
    oldPassword: string,
    newPassword: string,
  ): Promise<AxiosResponse<any> | ApiError> {
    try {
      const response = await MrsApi.client.post(`/account/${id}/password`, {
        oldPassword,
        newPassword,
      });
      return response;
    } catch (error: any) {
      MrsApi.checkToInvalidateToken(error);
      const a: ApiError = { json: error.response?.data || {}, noConnection: false };
      throw a;
    }
  }

  //Delete account
  static async deleteAccount(id: string): Promise<AxiosResponse<any> | ApiError> {
    try {
      const response = await MrsApi.client.post(`/account/${id}/delete`);
      return response;
    } catch (error: any) {
      MrsApi.checkToInvalidateToken(error);
      const a: ApiError = { json: error.response?.data || {}, noConnection: false };
      throw a;
    }
  }

  static async updateProfile(
    id: string | ApiError,
    email: string,
    password1: string,
    first_name: string,
    client_id: string,
  ): Promise<AxiosResponse<any> | ApiError> {
    const authObj = {
      username: email,
      email: email,
      password: password1,
      firstName: first_name,
      clientId: client_id,
    };

    try {
      console.warn('Sending updating request');
      const response = await MrsApi.client.post(`/profile/${id}`, authObj);
      console.log(response);
      console.log('=======');
      if (response.status > 300) {
        throw response;
      }
      return response;
    } catch (error: any) {
      console.warn('error updating profile');
      //console.log(error)
      const a: ApiError = { json: error.response.data, noConnection: false };
      console.log(a);
      throw a;
    }
  }

  static async login(email: string, password: string): Promise<AxiosResponse<any> | ApiError> {
    const authObj = {
      username: email,
      password,
    };

    try {
      const response = await MrsApi.client.post('/login', authObj);
      MrsApi.setToken(response.data.token);
      return response;
    } catch (error: any) {
      MrsApi.checkToInvalidateToken(error);
      console.warn('error logging in');
      const a: ApiError = { json: error.response.data, noConnection: false };
      console.log(a);
      throw a;
    }
  }

  static async logout(): Promise<AxiosResponse<any> | ApiError> {
    try {
      const response = await MrsApi.client.get('/logout');
      MrsApi.setToken('');
      return response;
    } catch (error) {
      return MrsApi.noConnectionError();
    }
  }
  static async resetPassword(email: string): Promise<AxiosResponse<any> | ApiError> {
    const authObj = {
      email,
    };
    try {
      const response = await MrsApi.client.post('/u/send-code-email/', authObj);
      return response;
    } catch (error) {
      throw MrsApi.noConnectionError();
    }
  }

  static async confirmCode(email: string, code: string): Promise<AxiosResponse<any> | ApiError> {
    const authObj = {
      email,
      code,
    };

    try {
      const response = await MrsApi.client.post('/u/send-code-email/conf/', authObj);
      return response;
    } catch (error) {
      console.log('error logging in');
      MrsApi.checkToInvalidateToken(error);
      throw MrsApi.noConnectionError();
    }
  }

  static async sendNewPassword(
    email: string,
    password1: string,
    password2: string,
    code: string,
  ): Promise<AxiosResponse<any> | ApiError> {
    const authObj = {
      email,
      password1,
      password2,
      code,
    };

    try {
      const response = await MrsApi.client.post('/u/send-code-email/code/', authObj);
      return response;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw MrsApi.noConnectionError();
    }
  }

  // --- Password Reset: Request Reset Link ---
  static async forgotPassword(email: string): Promise<AxiosResponse<any> | ApiError> {
    try {
      const response = await MrsApi.client.post('/u/forgot-password', { email });
      return response;
    } catch (error: any) {
      MrsApi.checkToInvalidateToken(error);
      throw MrsApi.noConnectionError();
    }
  }

  // --- Password Reset: Reset Password with Code ---
  static async resetPasswordWithCode(
    email: string,
    code: string,
    password: string,
  ): Promise<AxiosResponse<any> | ApiError> {
    try {
      const response = await MrsApi.client.post('/u/reset-password', { email, code, password });
      return response;
    } catch (error: any) {
      MrsApi.checkToInvalidateToken(error);
      throw MrsApi.noConnectionError();
    }
  }

  static async getUser(): Promise<User | ApiError | null> {
    try {
      const response = await MrsApi.client.get(`/user`);
      if (response.status > 299) {
        console.log('error getting user');
        console.warn(response.data);
        return {} as any;
      }
      MrsApi.user = response.data;
      return MrsApi.user as User;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getMrsApiUser(): Promise<MrsApiUser> {
    try {
      const response = await MrsApi.client.get(`/user`);
      if (response.status > 299) {
        console.log('error getting user');
        console.warn(response.data);
        return {} as MrsApiUser;
      }
      return response.data;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getUserId(): Promise<string | ApiError | null> {
    try {
      const response = await MrsApi.client.get(`/user`);
      if (response.status > 299) {
        console.log('error getting user');
        console.warn(response.data);
        return {} as any;
      }
      MrsApi.user = response.data as User;
      return MrsApi.user._id;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getUserName(): Promise<string | string | null> {
    try {
      const response = await MrsApi.client.get(`/user`);
      if (response.status > 299) {
        console.log('error getting user');
        console.warn(response.data);
        return '';
      }
      console.log(response);
      return response.data.username;
    } catch (error) {
      throw 'error';
    }
  }

  static async createDesign(
    name: string,
    description?: string,
    botProfilePicture?: string,
    folder?: string,
  ): Promise<Design | ApiError | null> {
    try {
      const obj = {
        name: name,
      } as any;
      if (botProfilePicture) {
        obj['botProfilePicture'] = botProfilePicture;
      }
      if (description) {
        obj['botDescription'] = description;
      }
      if (folder) {
        obj['folder'] = folder;
      }
      const response = await MrsApi.client.post(`/designs`, obj);
      if (response.status > 299) {
        console.log('error creating design');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Design;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getDesign(id: string): Promise<Design | ApiError> {
    try {
      const response = await MrsApi.client.get(`/designs/${id}`);
      if (response.status > 299) {
        console.log('error getting design');
        throw Error('error getting design');
      }
      return response.data as Design;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async updateDesign(
    id: string,
    name?: string,
    bot_name?: string,
    bot_profile_picture?: string,
    bot_description?: string,
    first_flow?: string,
    folder?: string,
    metadata?: Record<string, string>,
  ): Promise<Design | ApiError | null> {
    try {
      const obj = {} as any;
      if (name) {
        obj['name'] = name;
      }
      if (bot_name) {
        obj['bot_name'] = bot_name;
      }
      if (bot_profile_picture) {
        obj['bot_profile_picture'] = bot_profile_picture;
      }
      if (bot_description) {
        obj['bot_description'] = bot_description;
      }
      /*else{
        obj["bot_description"] =" ";
      }*/
      if (first_flow) {
        obj['first_flow'] = first_flow;
      }
      if (folder) {
        obj['folder'] = folder;
      }
      if (metadata) {
        obj['metadata'] = metadata;
      }
      if (
        !name &&
        !bot_name &&
        !bot_profile_picture &&
        !first_flow &&
        !bot_description &&
        !folder &&
        !metadata
      ) {
        console.warn('no data to update design');
        return {} as any;
      }
      const response = await MrsApi.client.post(`/designs/${id}`, obj);
      if (response.status > 299) {
        console.log('error updating design');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Design;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async cloneDesign(
    id: string,
    name: string,
    description?: string,
    folder?: string,
  ): Promise<Design | ApiError | null> {
    const obj = {} as any;
    if (name) {
      obj['name'] = name;
    }
    if (description) {
      obj['bot_description'] = description;
    }
    if (folder && folder != 'undefined') {
      obj['folder'] = folder;
    }
    try {
      const response = await MrsApi.client.post(`/designs/${id}/clone`, obj);
      if (response.status > 299) {
        console.log('error getting design');
        throw Error('error getting design');
      }
      return response.data as Design;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async deleteDesign(id: string): Promise<Design | ApiError | null> {
    try {
      const response = await MrsApi.client.post(`/designs/${id}`, { deleted: true });
      if (response.status > 299) {
        console.log('error deleting design');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Design;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getDesigns(): Promise<Design[] | ApiError | null> {
    try {
      const response = await MrsApi.client.get(`/designs`);
      if (response.status > 299) {
        console.log('error getting designs');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Design[];
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getFolders(): Promise<Folder[] | ApiError | null> {
    try {
      const response = await MrsApi.client.get(`/folders`);
      if (response.status > 299) {
        console.log('error getting folders');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Folder[];
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getFolder(id: string): Promise<Folder> {
    try {
      const response = await MrsApi.client.get(`/folders/${id}`);
      if (response.status > 299) {
        console.log('error getting folders');
        console.warn(response.data);
        return {} as Folder;
      }
      return response.data as Folder;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async newFolder(name: string, folder?: string): Promise<Folder | ApiError | null> {
    const obj = {} as any;
    if (name) {
      obj['name'] = name;
    }
    if (folder) {
      obj['folder'] = folder;
    }
    try {
      const response = await MrsApi.client.post(`/folders`, obj);
      if (response.status > 299) {
        console.log('error getting design');
        throw Error('error getting design');
      }
      return response.data as Folder;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async updateFolder(
    id: string,
    name: string,
    folder?: string,
  ): Promise<Folder | ApiError | null> {
    const obj = {} as any;
    if (name) {
      obj['name'] = name;
    }
    if (folder) {
      obj['folder'] = folder;
    }
    try {
      const response = await MrsApi.client.post(`/folders/${id}`, obj);
      if (response.status > 299) {
        console.log('error getting design');
        throw Error('error getting design');
      }
      return response.data as Folder;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async deleteFolder(id: string): Promise<Folder | ApiError | null> {
    try {
      const response = await MrsApi.client.post(`/folders/${id}`, { deleted: true });
      if (response.status > 299) {
        console.log('error deleting folder');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Folder;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async searchDesigns(query: string): Promise<Design[] | ApiError | null> {
    try {
      const response = await MrsApi.client.get(`/search?query=${query}`);
      if (response.status > 299) {
        console.log('error getting designs');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Design[];
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getFlow(id: string): Promise<Flow | ApiError | null> {
    try {
      const response = await MrsApi.client.get(`/flows/${id}`);
      if (response.status > 299) {
        console.log('error getting flow');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Flow;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getMobucksId(
    flow_id: string,
    edge_id?: string,
    suggestion_text?: string,
  ): Promise<string | ApiError | null> {
    try {
      let url = `/flows/${flow_id}/id`;
      if (edge_id) {
        url += `?edge_id=${edge_id}`;
      }
      if (suggestion_text && edge_id) {
        url += `&suggestion_text=${suggestion_text}`;
      }
      if (suggestion_text && !edge_id) {
        url += `?suggestion_text=${suggestion_text}`;
      }
      const response = await MrsApi.client.get(url);
      if (response.status > 299) {
        console.log('error getting design');
        throw Error('error getting design');
      }
      return response.data;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async addFlow(
    design_id: string,
    name: string = 'New flow',
    position_x: number = 0,
    position_y: number = 0,
  ): Promise<Flow | ApiError | null> {
    try {
      const obj = {
        name: name,
        position_x: position_x,
        position_y: position_y,
      };
      const response = await MrsApi.client.post(`/designs/${design_id}/flows`, obj);
      if (response.status > 299) {
        console.log('error creating flow');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Flow;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async updateFlow(
    flow_id: string,
    name: string = 'New flow',
    position_x: number = 0,
    position_y: number = 0,
  ): Promise<Flow | ApiError | null> {
    try {
      const obj = {
        name: name,
        position_x: position_x,
        position_y: position_y,
      };
      const response = await MrsApi.client.post(`/flows/${flow_id}/`, obj);
      if (response.status > 299) {
        console.log('error creating flow');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Flow;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async deleteFlow(flow_id: string): Promise<Flow | ApiError | null> {
    try {
      const response = await MrsApi.client.delete(`/flows/${flow_id}/`);
      if (response.status > 299) {
        console.log('error deleting flow');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Flow;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async addMessage(
    flow_id: string,
    text: string | null,
    type: string,
    from_bot: boolean,
    rich_message: any = undefined,
    metadata: Record<string, string> | undefined = undefined,
  ): Promise<Message | ApiError | null> {
    try {
      const obj = {
        text: text,
        from_bot: from_bot,
        rich_message: rich_message,
        type: type,
        metadata: metadata,
      };
      const response = await MrsApi.client.post(`/flows/${flow_id}/messages`, obj);
      if (response.status > 299) {
        console.log('error creating message');
        console.warn(response.data);
        return {} as any;
      }
      console.log('response.data', response.data);
      return response.data as Message;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async updateMessage(
    message_id: string,
    text: string | null,
    type: string,
    from_bot: boolean,
    rich_message: any = undefined,
    metadata: Record<string, string> | undefined = undefined,
  ): Promise<Message | ApiError | null> {
    try {
      const obj = {
        text: text,
        from_bot: from_bot,
        type: type,
        rich_message: rich_message,
        metadata: metadata,
      };
      const response = await MrsApi.client.post(`/messages/${message_id}`, obj);
      if (response.status > 299) {
        console.log('error updating message');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as any as Message;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getMessage(message_id: string): Promise<Message | ApiError | null> {
    try {
      const response = await MrsApi.client.get(`/messages/${message_id}`);
      if (response.status > 299) {
        console.log('error getting message');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as Message;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getEdges(design_id: string): Promise<string[] | ApiError | null> {
    try {
      const response = await MrsApi.client.get(`/designs/${design_id}/edges`);
      if (response.status > 299) {
        console.log('error getting edges');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as string[];
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getEdge(edge_id: string): Promise<BEdge | ApiError | null> {
    try {
      const response = await MrsApi.client.get(`/edges/${edge_id}`);
      if (response.status > 299) {
        console.log('error getting edge');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as BEdge;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async addEdge(
    design_id: string,
    from_flow_id: string,
    to_flow_id: string,
    source_handle: string,
  ): Promise<any | ApiError | null> {
    try {
      const obj = {
        source: from_flow_id,
        target: to_flow_id,
        source_handle: source_handle,
      };
      const response = await MrsApi.client.post(`/designs/${design_id}/edges`, obj);
      if (response.status > 299) {
        console.log('error creating edge');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as any;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async updateEdge(
    edge_id: string,
    from_flow_id: string,
    to_flow_id: string,
  ): Promise<any | ApiError | null> {
    try {
      const obj = {
        source: from_flow_id,
        target: to_flow_id,
      };
      const response = await MrsApi.client.post(`/edges/${edge_id}`, obj);
      if (response.status > 299) {
        console.log('error updating edge');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as any;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async deleteEdge(edge_id: string): Promise<any | ApiError | null> {
    console.log('deleting edge', edge_id);
    try {
      const response = await MrsApi.client.delete(`/edges/${edge_id}`);
      if (response.status > 299) {
        console.log('error deleting edge');
        console.warn(response.data);
        return {} as any;
      }
      return response.data as any;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getDesignExports(id: string): Promise<Design | ApiError | null> {
    try {
      const response = await MrsApi.client.get(`/designs/${id}/exports`);
      if (response.status > 299) {
        console.log('error getting design');
        throw Error('error getting design');
      }
      return response.data as Design;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }
  static async requestVideoExport(id: string): Promise<Design | ApiError | null> {
    try {
      const response = await MrsApi.client.post(`/designs/${id}/video`);
      if (response.status > 299) {
        console.log('error getting design');
        throw Error('error getting design');
      }
      return response.data;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getFirstFlow(id: string): Promise<Flow[] | ApiError | null> {
    try {
      const response = await MrsApi.client.get(`/design/${id}/get-source-only-flows`);
      return response.data;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async prepareFirstFlow(id: string): Promise<Flow[] | ApiError | null> {
    try {
      const response = await MrsApi.client.post(`/design/${id}/update-source-only-flow`);
      return response.data;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async deleteEdgesBySourceHandles(
    designId: string,
    sourceHandles: string[],
  ): Promise<object | ApiError | null> {
    try {
      const response = await MrsApi.client.post(
        `/designs/${designId}/delete-edges-by-source-handles`,
        { sourceHandles },
      );
      return response.data;
    } catch (error) {
      MrsApi.checkToInvalidateToken(error);
      throw error;
    }
  }
}
