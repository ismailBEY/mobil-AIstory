import 'package:dio/dio.dart';
import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ing_hikaye_flutter/src/auth/login_screen.dart';
import 'package:ing_hikaye_flutter/src/core/api_client.dart';
import 'package:ing_hikaye_flutter/src/screens/account_screens.dart';
import 'package:ing_hikaye_flutter/src/screens/learning_screens.dart';

void main() {
  testWidgets('library items remain reachable by scrolling on a small screen', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(320, 640);
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    final client = ApiClient(const FlutterSecureStorage());
    client.dio.interceptors.clear();
    client.dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) => handler.resolve(
          Response<dynamic>(
            requestOptions: options,
            statusCode: 200,
            data: [
              for (var i = 1; i <= 15; i++)
                {
                  'id': i,
                  'topic': 'Hikâye $i',
                  'level': 'A2',
                  'source_text': 'A story.',
                },
            ],
          ),
        ),
      ),
    );
    await tester.pumpWidget(
      ProviderScope(
        overrides: [apiClientProvider.overrideWithValue(client)],
        child: MaterialApp(
          builder: (context, child) => MediaQuery(
            data: MediaQuery.of(context)
                .copyWith(textScaler: TextScaler.linear(1.5)),
            child: child!,
          ),
          home: const LibraryScreen(),
        ),
      ),
    );
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(
      find.text('Hikâye 15'),
      250,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Hikâye 15'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('quiz options and submit remain reachable on a small screen', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(320, 640);
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    final client = ApiClient(const FlutterSecureStorage());
    client.dio.interceptors.clear();
    client.dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) => handler.resolve(
          Response<dynamic>(
            requestOptions: options,
            statusCode: 200,
            data: [
              for (var i = 1; i <= 5; i++)
                {
                  'id': i,
                  'question': 'Hikâyede $i numaralı sorunun yanıtı nedir?',
                  'options': [
                    {'id': i * 10, 'label': 'Birinci seçenek $i'},
                    {'id': i * 10 + 1, 'label': 'İkinci seçenek $i'},
                  ],
                },
            ],
          ),
        ),
      ),
    );
    await tester.pumpWidget(
      ProviderScope(
        overrides: [apiClientProvider.overrideWithValue(client)],
        child: MaterialApp(
          builder: (context, child) => MediaQuery(
            data: MediaQuery.of(context)
                .copyWith(textScaler: TextScaler.linear(1.5)),
            child: child!,
          ),
          home: const StoryQuizScreen(storyId: '12'),
        ),
      ),
    );
    await tester.pumpAndSettle();
    for (var i = 1; i <= 5; i++) {
      final option = find.text('Birinci seçenek $i');
      await tester.scrollUntilVisible(
        option,
        180,
        scrollable: find.byType(Scrollable).first,
      );
      await tester.tap(option);
      await tester.pumpAndSettle();
    }
    await tester.ensureVisible(find.text('Testi tamamla'));
    expect(find.text('Testi tamamla'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  for (final size in [const Size(320, 640), const Size(800, 1000)]) {
    testWidgets(
      'learning screens render at ${size.width} width with large text',
      (tester) async {
        tester.view.devicePixelRatio = 1;
        tester.view.physicalSize = size;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);

        final story = <String, dynamic>{
          'id': 12,
          'topic': 'Lost cat',
          'level': 'A2',
          'source_text': 'The cat ran.',
          'translated_text': 'Kedi koştu.',
        };
        final responses = <String, dynamic>{
          'stories': [story],
          'stories/explore': [story],
          'stories/12/comments': [],
          'stories/12/questions': [
            {
              'id': 31,
              'question': 'Kedi ne yaptı?',
              'options': [
                {'id': 41, 'label': 'Koştu'},
                {'id': 42, 'label': 'Uyudu'},
              ],
            },
          ],
          'leaderboard': [],
          'user/notifications': [],
          'user/report': {'storiesThisWeek': 1, 'quizzesThisWeek': 0},
          'user/quiz-attempts': [],
          'auth/me': {
            'username': 'deniz',
            'email': 'deniz@example.com',
            'preferred_level': 'A2',
            'xp': 120,
            'streak': 3,
          },
        };
        final client = ApiClient(const FlutterSecureStorage());
        client.dio.interceptors.clear();
        client.dio.interceptors.add(
          InterceptorsWrapper(
            onRequest: (options, handler) {
              if (!responses.containsKey(options.path)) {
                handler.reject(DioException(requestOptions: options));
                return;
              }
              handler.resolve(
                Response<dynamic>(
                  requestOptions: options,
                  statusCode: 200,
                  data: responses[options.path],
                ),
              );
            },
          ),
        );
        final screens = <(Widget, String)>[
          (const LibraryScreen(), 'Lost cat'),
          (const LibrarySearchScreen(), 'Lost cat'),
          (StoryReaderScreen(storyId: '12', story: story), 'The cat ran.'),
          (CommunityStoryScreen(storyId: '12', story: story), 'The cat ran.'),
          (const StoryQuizScreen(storyId: '12'), 'Kedi ne yaptı?'),
          (const ExploreScreen(), 'Lost cat'),
          (const LeaderboardScreen(), 'Sıralama hazır değil'),
          (const NotificationsScreen(), 'Yeni bildirimin yok'),
          (const ActivityReportScreen(), 'Bu hafta oluşturulan hikâye'),
          (const DashboardScreen(), 'Öğrenme ilerlemen'),
          (const ProfileScreen(), 'deniz'),
          (const EditProfileScreen(), 'Değişiklikleri kaydet'),
          (StoryDetailScreen(storyId: '12', story: story), 'Hikâyeyi oku'),
          (
            const QuizResultScreen(
              storyId: '12',
              result: {'score': 4, 'total': 5, 'percent': 80, 'xpEarned': 16},
            ),
            '4 / 5',
          ),
        ];
        for (final (screen, expected) in screens) {
          await tester.pumpWidget(
            ProviderScope(
              key: UniqueKey(),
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
          expect(
            tester.takeException(),
            isNull,
            reason: screen.runtimeType.toString(),
          );
          expect(
            find.text(expected),
            findsWidgets,
            reason: screen.runtimeType.toString(),
          );
        }
      },
    );
  }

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
