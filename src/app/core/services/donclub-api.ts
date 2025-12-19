import axios, { AxiosInstance } from 'axios';
import { environment } from 'src/environments/environment';
import { DonClubApiClient } from './api-client';

let _axios: AxiosInstance | null = null;
let _client: DonClubApiClient | null = null;

export function getAxios(): AxiosInstance {
    if (_axios) return _axios;

    _axios = axios.create({
        baseURL: environment.apiBaseUrl, // مثلا https://localhost:7175
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });

    return _axios;
}

export function getDonClubClient(): DonClubApiClient {
    if (_client) return _client;

    const ax = getAxios();
    _client = new DonClubApiClient(environment.apiBaseUrl, ax);
    return _client;
}
