import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ing_hikaye_flutter/src/auth/login_screen.dart';
import 'package:ing_hikaye_flutter/src/core/api_client.dart';
import 'package:ing_hikaye_flutter/src/screens/account_screens.dart';
import 'package:ing_hikaye_flutter/src/screens/learning_screens.dart';

void main() {
  for (final size in [const Size(320, 640), const Size(800, 1000)]) {
    testWidgets('forms remain usable at ${size.width} width and large text', (
      tester,
    ) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = size;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      final client = ApiClient(const FlutterSecureStorage());
      client.dio.interceptors.clear();
      client.dio.interceptors.add(
        InterceptorsWrapper(
          onRequest: (options, handler) {
            handler.resolve(
              Response<dynamic>(
                requestOptions: options,
                statusCode: 200,
                data: {
                  'preferred_level': 'A2',
                  'native_language': 'Turkish',
                  'theme': 'system',
                  'notifications_enabled': 1,
                },
              ),
            );
          },
        ),
      );

      Future<void> show(Widget screen) async {
        await tester.pumpWidget(
          ProviderScope(
            overrides: [apiClientProvider.overrideWithValue(client)],
            child: MaterialApp(
              builder: (context, child) => MediaQuery(
                data: MediaQuery.of(context)
                    .copyWith(textScaler: TextScaler.linear(1.5)),
                child: child!,
              ),
              home: screen,
            ),
          ),
        );
        await tester.pumpAndSettle();
      }

      await show(const LoginScreen(initiallyRegistering: true));
      await tester.ensureVisible(find.text('Hesap oluştur'));
      expect(find.text('Hesap oluştur'), findsOneWidget);
      expect(tester.takeException(), isNull);

      await show(const StoryGeneratorScreen());
      await tester.scrollUntilVisible(
        find.text('Hikâye oluştur'),
        200,
        scrollable: find.byType(Scrollable).first,
      );
      await tester.tap(find.text('Hikâye oluştur'));
      await tester.pumpAndSettle();
      expect(find.text('Bir konu gir.'), findsOneWidget);
      expect(tester.takeException(), isNull);

      await show(const SettingsScreen());
      await tester.scrollUntilVisible(
        find.text('Ayarları kaydet'),
        200,
        scrollable: find.byType(Scrollable).first,
      );
      expect(find.text('Ayarları kaydet'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });
  }
}
