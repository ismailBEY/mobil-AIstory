import 'package:flutter/foundation.dart';
import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../core/api_client.dart';

class AuthRepository {
  AuthRepository(this._dio, this._storage);

  static const _tokenKey = authTokenKey;

  final Dio _dio;
  final FlutterSecureStorage _storage;

  Future<Map<String, dynamic>> login(String username, String password) async {
    try {
      final response = await _dio.post<Map<String, dynamic>>(
        'auth/login',
        data: {'username': username.trim(), 'password': password},
      );
      final data = response.data!;
      await _storage.write(key: _tokenKey, value: data['token'] as String);
      return Map<String, dynamic>.from(data['user'] as Map);
    } on DioException catch (error) {
      throw _apiError(error);
    }
  }

  Future<void> register({
    required String username,
    required String email,
    required String password,
  }) async {
    try {
      await _dio.post<void>(
        'auth/register',
        data: {
          'username': username.trim(),
          'email': email.trim(),
          'password': password,
          'nativeLanguage': 'Türkçe',
        },
      );
    } on DioException catch (error) {
      throw _apiError(error);
    }
  }

  Future<Map<String, dynamic>?> restoreSession() async {
    final token = await _storage.read(key: _tokenKey);
    if (token == null || token.isEmpty) return null;

    try {
      final response = await _dio.get<Map<String, dynamic>>(
        'auth/me',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );
      return response.data;
    } on DioException catch (error) {
      if (error.response?.statusCode == 401) {
        await logout();
        return null;
      }
      rethrow;
    }
  }

  Future<void> logout() => _storage.delete(key: _tokenKey);

  Exception _apiError(DioException error) {
    debugPrint(
      'DioException [${error.type}]: ${error.message}, response: ${error.response?.data}',
    );
    final data = error.response?.data;
    if (data is Map && data['error'] is String) {
      final serverMsg = data['error'] as String;
      if (serverMsg.contains('Invalid credentials')) {
        return Exception('Geçersiz kullanıcı adı veya şifre.');
      }
      if (serverMsg.contains('Username already exists')) {
        return Exception('Bu kullanıcı adı zaten alınmış.');
      }
      if (serverMsg.contains('Email already exists')) {
        return Exception('Bu e-posta adresi zaten kayıtlı.');
      }
      if (serverMsg.contains('required')) {
        return Exception('Lütfen tüm zorunlu alanları doldurun.');
      }
      return Exception(serverMsg);
    }
    if (error.type == DioExceptionType.connectionTimeout ||
        error.type == DioExceptionType.connectionError ||
        error.type == DioExceptionType.sendTimeout ||
        error.type == DioExceptionType.receiveTimeout ||
        error.message?.contains('SocketException') == true ||
        error.error.toString().contains('SocketException')) {
      return Exception(
        'Sunucuya bağlanılamadı. Backend sunucusunun (port 5000) çalıştığından emin olun.',
      );
    }
    return Exception(
      'İstek tamamlanamadı: ${error.message ?? "Bilinmeyen hata"}',
    );
  }
}
