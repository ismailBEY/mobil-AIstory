import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/api_client.dart';
import 'auth_repository.dart';

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  final client = ref.watch(apiClientProvider);
  return AuthRepository(client.dio, client.storage);
});

final authControllerProvider = NotifierProvider<AuthController, AuthState>(
  AuthController.new,
);

enum AuthStatus { loading, signedOut, signedIn }

class AuthState {
  const AuthState({required this.status, this.user, this.error});

  final AuthStatus status;
  final Map<String, dynamic>? user;
  final String? error;
}

class AuthController extends Notifier<AuthState> {
  late final AuthRepository _repository;

  @override
  AuthState build() {
    _repository = ref.watch(authRepositoryProvider);
    unawaited(_restoreSession());
    return const AuthState(status: AuthStatus.loading);
  }

  Future<void> _restoreSession() async {
    try {
      final user = await _repository.restoreSession();
      state = AuthState(
        status: user == null ? AuthStatus.signedOut : AuthStatus.signedIn,
        user: user,
      );
    } catch (_) {
      await _repository.logout();
      state = const AuthState(status: AuthStatus.signedOut);
    }
  }

  Future<void> login(String username, String password) async {
    state = const AuthState(status: AuthStatus.loading);
    try {
      final user = await _repository.login(username, password);
      state = AuthState(status: AuthStatus.signedIn, user: user);
    } catch (error) {
      state = AuthState(
        status: AuthStatus.signedOut,
        error: _readableError(error),
      );
    }
  }

  Future<String?> register({
    required String username,
    required String email,
    required String password,
  }) async {
    try {
      await _repository.register(
        username: username,
        email: email,
        password: password,
      );
      state = const AuthState(status: AuthStatus.signedOut);
      return null;
    } catch (error) {
      return _readableError(error);
    }
  }

  Future<void> logout() async {
    await _repository.logout();
    state = const AuthState(status: AuthStatus.signedOut);
  }

  String _readableError(Object error) {
    final message = error.toString().replaceFirst('Exception: ', '');
    if (message.contains('SocketException') || message.contains('connection')) {
      return 'Sunucuya bağlanılamadı. API adresini ve backend durumunu kontrol edin.';
    }
    return message;
  }
}
