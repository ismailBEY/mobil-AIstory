import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../auth/auth_controller.dart';
import 'api_client.dart';

final appThemeModeProvider = FutureProvider<ThemeMode>((ref) async {
  final authState = ref.watch(authControllerProvider);
  if (authState.status != AuthStatus.signedIn) return ThemeMode.system;

  try {
    final response = await ref
        .watch(apiClientProvider)
        .dio
        .get('user/settings');
    final data = response.data is Map
        ? Map<String, dynamic>.from(response.data as Map)
        : const <String, dynamic>{};
    return switch (data['theme']) {
      'dark' => ThemeMode.dark,
      'light' => ThemeMode.light,
      _ => ThemeMode.system,
    };
  } catch (_) {
    return ThemeMode.system;
  }
});
